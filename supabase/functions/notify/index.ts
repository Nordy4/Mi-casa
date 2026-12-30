// Mi casa · Edge Function "notify" (Supabase): avisos en el móvil con Web Push.
//
// POST { action: 'key' }  → { publicKey } (para suscribir un móvil).
// POST { tbl, id }        → avisa de que se ha añadido ese registro (hoy solo `wishlist_items`).
//
// A quién: a los móviles de la persona que NO lo añadió. Si no se sabe quién lo añadió, o no se pudo
// entregar a ninguno de los suyos, a todos los demás móviles suscritos de la cuenta.
//
// Seguridad:
// - Exige un usuario con sesión; las suscripciones y el registro se leen con SU sesión (RLS).
// - El texto sale del registro guardado, no de lo que mande la petición.
// - La clave privada VAPID vive en `push_config`, que solo puede leer el servidor.
// - CORS solo para los orígenes de la app. Los errores no devuelven detalles internos.

import { createClient } from 'npm:@supabase/supabase-js@2.119.0';
import webpush from 'npm:web-push@3.6.7';

const ALLOWED_ORIGINS = new Set([
  'https://nordy4.github.io',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
]);

const MAX_REQUEST_BYTES = 1024;
const TIMEOUT_MS = 8000;
const TTL_SECONDS = 3 * 24 * 3600;
const VAPID_SUBJECT = 'https://nordy4.github.io';

/** Igual que PERSON_LABEL en src/core/lib/person.ts. */
const PERSON_LABEL: Record<string, string> = { me: 'Goyo', partner: 'Bebé' };

interface Subscription {
  endpoint: string;
  p256dh: string;
  auth: string;
  person: string;
}

interface Notice {
  title: string;
  body: string;
  /** Ruta de la app que se abre al tocar el aviso. */
  path: string;
  /** Mismo tag = sustituye al anterior (un reintento no duplica el aviso). */
  tag: string;
}

function corsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get('Origin') ?? '';
  const headers: Record<string, string> = {
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
    'X-Content-Type-Options': 'nosniff',
  };
  if (ALLOWED_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}

function json(req: Request, body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(req), 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

/** Claves VAPID; las crea la primera vez (si dos llamadas coinciden, gana la primera guardada). */
async function vapidKeys(): Promise<{ public_key: string; private_key: string }> {
  const read = () => admin.from('push_config').select('public_key, private_key').maybeSingle();
  let { data, error } = await read();
  if (error) throw error;
  if (!data) {
    const keys = webpush.generateVAPIDKeys();
    const { error: insertError } = await admin
      .from('push_config')
      .insert({ public_key: keys.publicKey, private_key: keys.privateKey });
    if (insertError && insertError.code !== '23505') throw insertError;
    ({ data, error } = await read());
    if (error || !data) throw error ?? new Error('sin claves');
  }
  return data;
}

function wishlistNotice(id: string, item: Record<string, unknown>): Notice {
  const who = PERSON_LABEL[String(item.addedBy)];
  const name = String(item.title ?? '').slice(0, 200);
  const price =
    typeof item.priceCents === 'number'
      ? new Intl.NumberFormat('es-ES', {
          style: 'currency',
          currency: 'EUR',
          minimumFractionDigits: item.priceCents % 100 ? 2 : 0,
        }).format(item.priceCents / 100)
      : '';
  return {
    title: who ? `${who} ha añadido a la wishlist` : 'Nuevo en la wishlist',
    body: [name, price].filter(Boolean).join(' · '),
    path: '/wishlist',
    tag: `wishlist-${id}`,
  };
}

const NOTICES: Record<string, (id: string, data: Record<string, unknown>) => Notice> = {
  wishlist_items: wishlistNotice,
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return json(req, { error: 'Método no permitido' }, 405);

  let input: { action?: unknown; tbl?: unknown; id?: unknown };
  try {
    const raw = await req.text();
    if (raw.length > MAX_REQUEST_BYTES) return json(req, { error: 'Petición demasiado grande' }, 413);
    input = JSON.parse(raw) ?? {};
  } catch {
    return json(req, { error: 'Petición no válida' }, 400);
  }

  try {
    const authorization = req.headers.get('Authorization') ?? '';
    const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: auth } = await client.auth.getUser(authorization.replace(/^Bearer\s+/i, ''));
    if (!auth.user) return json(req, { error: 'Inicia sesión' }, 401);

    if (input.action === 'key') return json(req, { publicKey: (await vapidKeys()).public_key });

    const { tbl, id } = input;
    if (typeof tbl !== 'string' || typeof id !== 'string' || !Object.hasOwn(NOTICES, tbl)) {
      return json(req, { error: 'Petición no válida' }, 400);
    }

    const { data: row, error: rowError } = await client
      .from('sync_records')
      .select('data')
      .eq('tbl', tbl)
      .eq('id', id)
      .eq('deleted', false)
      .maybeSingle();
    if (rowError) throw rowError;
    if (!row?.data) return json(req, { sent: 0 }); // borrado antes de avisar

    const { data: subs, error: subsError } = await client
      .from('push_subscriptions')
      .select('endpoint, p256dh, auth, person');
    if (subsError) throw subsError;
    if (!subs.length) return json(req, { sent: 0 });

    const keys = await vapidKeys();
    const payload = JSON.stringify(NOTICES[tbl](id, row.data));

    const send = async (sub: Subscription): Promise<boolean> => {
      try {
        const details = webpush.generateRequestDetails(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          payload,
          {
            vapidDetails: { subject: VAPID_SUBJECT, publicKey: keys.public_key, privateKey: keys.private_key },
            TTL: TTL_SECONDS,
            urgency: 'high',
          },
        );
        const res = await fetch(details.endpoint, {
          method: 'POST',
          headers: details.headers as Record<string, string>,
          body: details.body,
          redirect: 'manual',
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        await res.body?.cancel().catch(() => {});
        if (res.ok) return true;
        console.error('[notify] envío rechazado', res.status);
        // El móvil ya no existe para el servicio de push (app desinstalada, permiso retirado…).
        if (res.status === 404 || res.status === 410) {
          await client.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
        }
      } catch (err) {
        console.error('[notify] envío fallido', err instanceof Error ? err.message : err);
      }
      return false;
    };
    const sendAll = async (list: Subscription[]) => (await Promise.all(list.map(send))).filter(Boolean).length;

    const addedBy = row.data.addedBy;
    const known = addedBy === 'me' || addedBy === 'partner';
    const others = known ? subs.filter((s) => s.person !== addedBy) : subs;
    let sent = await sendAll(others);
    if (!sent) sent = await sendAll(subs.filter((s) => !others.includes(s)));
    return json(req, { sent });
  } catch (err) {
    console.error('[notify]', err instanceof Error ? err.message : JSON.stringify(err));
    return json(req, { error: 'No se pudo enviar el aviso' }, 500);
  }
});
