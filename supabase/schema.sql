-- Mi casa · esquema de Supabase para la sincronización.
-- Pégalo entero en Supabase → SQL Editor → Run. Se puede ejecutar varias veces sin romper nada.
--
-- Una sola tabla genérica: cada fila es un registro de una tabla local (IndexedDB) de la app.
-- Así los módulos nuevos se sincronizan solos, sin tocar este esquema.

create table if not exists public.sync_records (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  tbl        text        not null,               -- tabla local, p. ej. 'compra_items'
  id         text        not null,               -- id del registro (UUID de la app)
  data       jsonb,                              -- el registro tal cual (null si está borrado)
  deleted    boolean     not null default false, -- borrado: se mantiene la marca para los otros dispositivos
  updated_at timestamptz not null default now(), -- hora del servidor del último cambio (cursor de descarga)
  primary key (user_id, tbl, id)
);

create index if not exists sync_records_user_updated on public.sync_records (user_id, updated_at);

-- Validación en el servidor: aunque alguien use la API directamente con una sesión válida,
-- solo entran filas con forma de "registro de la app" y de tamaño razonable.
alter table public.sync_records drop constraint if exists sync_records_tbl_format;
alter table public.sync_records add constraint sync_records_tbl_format
  check (tbl ~ '^[a-z]+_[a-z0-9_]+$' and length(tbl) <= 64);
alter table public.sync_records drop constraint if exists sync_records_id_format;
alter table public.sync_records add constraint sync_records_id_format
  check (length(id) between 1 and 100 and id !~ '[[:cntrl:]]');
alter table public.sync_records drop constraint if exists sync_records_data_shape;
alter table public.sync_records add constraint sync_records_data_shape
  check (data is null or (jsonb_typeof(data) = 'object' and pg_column_size(data) <= 65536));

-- La hora del cambio la pone siempre el servidor (no el reloj del móvil).
create or replace function public.sync_records_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.sync_records_touch() from public, anon, authenticated;

drop trigger if exists sync_records_touch on public.sync_records;
create trigger sync_records_touch
  before insert or update on public.sync_records
  for each row execute function public.sync_records_touch();

-- Seguridad: cada usuario solo ve y modifica sus propias filas.
alter table public.sync_records enable row level security;

drop policy if exists "sync_records: solo el dueño" on public.sync_records;
create policy "sync_records: solo el dueño" on public.sync_records
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.sync_records from anon;
grant select, insert, update, delete on public.sync_records to authenticated;

-- Mantener el proyecto activo (el plan gratuito lo pausa tras ~7 días sin uso).
-- La llama cada 3 días .github/workflows/supabase-keepalive.yml. Solo devuelve la hora:
-- no lee ni expone ningún dato.
create or replace function public.keepalive() returns timestamptz
language sql stable set search_path = '' as $$
  select now();
$$;

revoke all on function public.keepalive() from public;
grant execute on function public.keepalive() to anon, authenticated;

-- Archivos de la app (fotos; hoy ningún módulo las usa). Bucket privado `files`: cada usuario solo lee y
-- escribe en su carpeta `<user_id>/…` (core/sync/files.ts). Solo imágenes de hasta 2 MB.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('files', 'files', false, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "files: leer lo mío" on storage.objects;
create policy "files: leer lo mío" on storage.objects for select to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "files: subir lo mío" on storage.objects;
create policy "files: subir lo mío" on storage.objects for insert to authenticated
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "files: cambiar lo mío" on storage.objects;
create policy "files: cambiar lo mío" on storage.objects for update to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "files: borrar lo mío" on storage.objects;
create policy "files: borrar lo mío" on storage.objects for delete to authenticated
  using (bucket_id = 'files' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Avisos (Web Push). Una fila por móvil/navegador con los avisos activados. `person` es el ajuste
-- "¿Quién usa este dispositivo?" (los dos comparten cuenta). La Edge Function `notify` envía a estas
-- direcciones, por eso solo se admiten las de los servicios de push de los navegadores.
create table if not exists public.push_subscriptions (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  endpoint   text        not null,
  p256dh     text        not null,
  auth       text        not null,
  person     text        not null,
  created_at timestamptz not null default now(),
  primary key (user_id, endpoint)
);

alter table public.push_subscriptions drop constraint if exists push_subscriptions_shape;
alter table public.push_subscriptions add constraint push_subscriptions_shape check (
  person in ('me', 'partner')
  and length(endpoint) <= 1024
  and endpoint ~ '^https://([a-z0-9-]+\.)*(googleapis\.com|google\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)/'
  and p256dh ~ '^[A-Za-z0-9_-]{80,100}$'
  and auth ~ '^[A-Za-z0-9_-]{16,40}$'
);

alter table public.push_subscriptions enable row level security;

drop policy if exists "push_subscriptions: solo el dueño" on public.push_subscriptions;
create policy "push_subscriptions: solo el dueño" on public.push_subscriptions
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.push_subscriptions from anon;
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- Claves VAPID con las que se firman los avisos. Las genera la función `notify` la primera vez.
-- Sin políticas a propósito: solo las lee el servidor (service_role), nunca la app.
create table if not exists public.push_config (
  id          boolean primary key default true check (id),
  public_key  text not null,
  private_key text not null
);

alter table public.push_config enable row level security;
revoke all on public.push_config from public, anon, authenticated;
grant select, insert on public.push_config to service_role;
