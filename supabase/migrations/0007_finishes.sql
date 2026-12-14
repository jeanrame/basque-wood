-- Acabados editables desde el CMS, por colección.
-- No toca las tablas de Hauka. Pégalo en el SQL Editor de Supabase y ejecútalo.
-- Si 0001 y 0002 ya están aplicados, este script se puede ejecutar solo.

alter table public.bw_collections
  add column if not exists finishes_enabled boolean not null default true;

create table if not exists public.bw_finishes (
  id uuid primary key,
  collection_slug text not null references public.bw_collections (slug) on delete cascade,
  model_slug text not null references public.bw_models (slug) on delete cascade,
  tipo text not null,
  name text not null,
  level text not null,
  code text not null,
  reference text not null,
  alto text not null default '',
  ancho text not null default '',
  grosor text not null default '',
  image_url text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists bw_finishes_collection_idx on public.bw_finishes (collection_slug, sort_order);

alter table public.bw_finishes enable row level security;

grant select on public.bw_finishes to anon, authenticated;
grant insert, update, delete on public.bw_finishes to authenticated;

drop policy if exists "bw_finishes_public_read" on public.bw_finishes;
create policy "bw_finishes_public_read" on public.bw_finishes
  for select to anon, authenticated
  using (published = true);

drop policy if exists "bw_finishes_editor_all" on public.bw_finishes;
create policy "bw_finishes_editor_all" on public.bw_finishes
  for all to authenticated
  using (public.bw_is_editor())
  with check (public.bw_is_editor());
