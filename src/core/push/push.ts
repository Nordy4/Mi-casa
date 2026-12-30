import { useSyncExternalStore } from 'react';
import { getDevicePerson, setDevicePerson, subscribeDevicePerson, type Person } from '@/core/lib/person';
import { supabase } from '@/core/sync/client';

/**
 * Avisos en este dispositivo (Web Push). La suscripción del navegador es la fuente de verdad; en
 * Supabase (`push_subscriptions`) se guarda su dirección y qué persona usa el dispositivo.
 */
export type PushState = 'unsupported' | 'blocked' | 'off' | 'on';

const TABLE = 'push_subscriptions';

let state: PushState = 'off';
const listeners = new Set<() => void>();

function setState(next: PushState) {
  state = next;
  listeners.forEach((fn) => fn());
}

export function usePushState(): PushState {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => state,
  );
}

const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

async function currentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

async function save(subscription: PushSubscription): Promise<void> {
  const { keys } = subscription.toJSON();
  const { error } = await supabase.from(TABLE).upsert(
    { endpoint: subscription.endpoint, p256dh: keys?.p256dh, auth: keys?.auth, person: getDevicePerson() },
    { onConflict: 'user_id,endpoint' },
  );
  if (error) throw error;
}

/** Actualiza el estado y, si están activados, la dirección y la persona guardadas en la nube. */
async function refresh(): Promise<void> {
  if (!supported()) return setState('unsupported');
  if (Notification.permission === 'denied') return setState('blocked');
  const subscription = await currentSubscription();
  setState(subscription ? 'on' : 'off');
  if (!subscription || !navigator.onLine) return;
  const { data } = await supabase.auth.getSession();
  if (data.session) await save(subscription);
}

const refreshQuietly = () => void refresh().catch((err: unknown) => console.error('[avisos]', err));

/** Activa los avisos. Llamar desde un toque del usuario (el navegador pide permiso). */
export async function enablePush(person: Person): Promise<void> {
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    setState(permission === 'denied' ? 'blocked' : 'off');
    throw new Error('Sin el permiso de notificaciones no se pueden activar los avisos.');
  }
  setDevicePerson(person);
  if (!navigator.onLine) throw new Error('Sin conexión. Inténtalo cuando tengas internet.');
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration?.active) throw new Error('La app aún se está preparando. Ciérrala, ábrela y vuelve a intentarlo.');

  const { data, error } = await supabase.functions.invoke<{ publicKey: string }>('notify', { body: { action: 'key' } });
  if (error || !data?.publicKey) throw new Error('No se pudo conectar con el servicio de avisos. Inténtalo más tarde.');

  // Empieza de cero: una suscripción anterior podría ser de otra clave.
  await disablePush();
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: data.publicKey,
  });
  try {
    await save(subscription);
  } catch (err) {
    console.error('[avisos]', err);
    await subscription.unsubscribe();
    throw new Error('No se pudo guardar este dispositivo. Inténtalo más tarde.');
  }
  setState('on');
}

/** Desactiva los avisos en este dispositivo. Sin conexión también vale: la dirección deja de existir. */
export async function disablePush(): Promise<void> {
  if (!supported()) return;
  const subscription = await currentSubscription();
  if (subscription) {
    await subscription.unsubscribe();
    const { error } = await supabase.from(TABLE).delete().eq('endpoint', subscription.endpoint);
    if (error) console.error('[avisos]', error);
  }
  if (state === 'on') setState('off');
}

let started = false;

/** Al arrancar: estado inicial y mantener al día la persona de este dispositivo. */
export function startPush(): void {
  if (started) return;
  started = true;
  refreshQuietly();
  subscribeDevicePerson(refreshQuietly);
  window.addEventListener('online', refreshQuietly);
  // Por si cambia el permiso en los ajustes del móvil.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') refreshQuietly();
  });
}
