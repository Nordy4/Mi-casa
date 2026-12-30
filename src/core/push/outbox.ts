import { metaTable } from '@/core/db/db';
import { supabase } from '@/core/sync/client';

/**
 * Cola de avisos por enviar a la otra persona. Se apunta al añadir algo (en la misma transacción) y
 * se vacía tras sincronizar, cuando el registro ya está en la nube: así funciona sin conexión.
 * El texto y los destinatarios los decide la Edge Function `notify`.
 */
const PREFIX = 'notice:';

export async function queueNotice(tbl: string, id: string): Promise<void> {
  await metaTable().put({ key: `${PREFIX}${tbl}/${id}`, value: { tbl, id } });
}

/** Claves pendientes. Léelas ANTES de subir: lo que se añada después aún no está en la nube. */
export function pendingNotices(): Promise<string[]> {
  return metaTable().where('key').startsWith(PREFIX).primaryKeys();
}

export async function clearNotices(): Promise<void> {
  await metaTable().where('key').startsWith(PREFIX).delete();
}

/** Envía los avisos de esas claves. Los que fallan se quedan para la próxima sincronización. */
export async function sendNotices(keys: string[]): Promise<void> {
  for (const key of keys) {
    const entry = await metaTable().get(key);
    if (!entry) continue;
    const { error } = await supabase.functions.invoke('notify', { body: entry.value as { tbl: string; id: string } });
    if (error) {
      console.error('[avisos]', error);
      return;
    }
    await metaTable().delete(key);
  }
}
