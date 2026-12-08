/**
 * Proyecto de Supabase de Mi casa (distinto del de Mis gestiones). Lo usan la app
 * (src/core/sync/client.ts) y la CSP (vite.config.ts). Si cambias la URL, cámbiala también en
 * vercel.json y .github/workflows/supabase-keepalive.yml.
 *
 * La clave "publishable" es pública por diseño (va dentro de la app): lo que protege los datos
 * es la seguridad por filas de supabase/schema.sql. NUNCA pongas aquí la clave secret / service_role.
 *
 * Mientras siga el valor de ejemplo, la sincronización está desactivada y la app funciona solo
 * en local (Ajustes lo indica).
 */
export const SUPABASE_URL = 'https://xgasthqgvnfrqpmawcmf.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_ARnNWarVjDUTyUSfa2X0dA_XJzLqcwV';

export const SUPABASE_CONFIGURED = !SUPABASE_URL.includes('TU-PROYECTO');
