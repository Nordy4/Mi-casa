import { createClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIGURED, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../../../supabase.config';

/** Proyecto de Supabase: ver supabase.config.ts (en la raíz del repo). */
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});

/** false mientras supabase.config.ts tenga el valor de ejemplo: la app funciona solo en local. */
export const syncConfigured = SUPABASE_CONFIGURED;

export const SYNC_TABLE = 'sync_records';
