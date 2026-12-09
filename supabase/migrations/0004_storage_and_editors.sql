-- Galería de modelos, fotos en Storage y gestión de editores.
-- Ejecuta antes 0001, 0002 y 0003.
-- No lee ni modifica las tablas del cotizador.
-- Las fotos públicas viven en el bucket bw-images.
-- Un editor ya autorizado puede añadir o quitar otros correos.
-- El usuario de Authentication se crea en el dashboard; aquí solo se autoriza el correo.

create table if not exists public.bw_model_images (
  id uuid primary key default gen_random_uuid(),
  model_slug text not null references public.bw_models (slug) on delete cascade,
  image_url text not null,
  image_alt text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists bw_model_images_model_idx
  on public.bw_model_images (model_slug, sort_order);

alter table public.bw_model_images enable row level security;

grant select on public.bw_model_images to anon, authenticated;
grant insert, update, delete on public.bw_model_images to authenticated;

drop policy if exists "bw_model_images_public_read" on public.bw_model_images;
create policy "bw_model_images_public_read" on public.bw_model_images
  for select to anon, authenticated
  using (
    exists (
      select 1
      from public.bw_models
      where bw_models.slug = bw_model_images.model_slug
        and bw_models.published = true
    )
    or public.bw_is_editor()
  );

drop policy if exists "bw_model_images_editor_write" on public.bw_model_images;
create policy "bw_model_images_editor_write" on public.bw_model_images
  for all to authenticated
  using (public.bw_is_editor())
  with check (public.bw_is_editor());

grant select, insert, delete on public.bw_editors to authenticated;

drop policy if exists "bw_editors_read_self" on public.bw_editors;
drop policy if exists "bw_editors_read_editors" on public.bw_editors;
create policy "bw_editors_read_editors" on public.bw_editors
  for select to authenticated
  using (public.bw_is_editor());

drop policy if exists "bw_editors_insert" on public.bw_editors;
create policy "bw_editors_insert" on public.bw_editors
  for insert to authenticated
  with check (public.bw_is_editor());

drop policy if exists "bw_editors_delete" on public.bw_editors;
create policy "bw_editors_delete" on public.bw_editors
  for delete to authenticated
  using (
    public.bw_is_editor()
    and lower(email) <> lower(coalesce(auth.jwt() ->> 'email', ''))
  );

insert into public.bw_editors (email)
values ('jmelchor@iho.com.mx')
on conflict (email) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bw-images',
  'bw-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "bw_images_public_read" on storage.objects;
create policy "bw_images_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'bw-images');

drop policy if exists "bw_images_editor_insert" on storage.objects;
create policy "bw_images_editor_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'bw-images' and public.bw_is_editor());

drop policy if exists "bw_images_editor_update" on storage.objects;
create policy "bw_images_editor_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'bw-images' and public.bw_is_editor())
  with check (bucket_id = 'bw-images' and public.bw_is_editor());

drop policy if exists "bw_images_editor_delete" on storage.objects;
create policy "bw_images_editor_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'bw-images' and public.bw_is_editor());
