-- Editores del CMS.
-- Este script solo crea bw_editors y permisos de escritura sobre tablas bw_.
-- No lee, modifica ni borra tablas del cotizador.
--
-- Antes de usarlo, ejecuta 0001_website.sql.
-- Después crea el usuario en Authentication → Users y autorízalo:
--   insert into public.bw_editors (email) values ('persona@basquewood.eu');
-- El correo tiene que coincidir con el de Authentication.

create table if not exists public.bw_editors (
  email text primary key,
  created_at timestamptz not null default now()
);

alter table public.bw_editors enable row level security;

grant select on public.bw_editors to authenticated;

drop policy if exists "bw_editors_read_self" on public.bw_editors;
create policy "bw_editors_read_self" on public.bw_editors
  for select to authenticated
  using (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));

create or replace function public.bw_is_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.bw_editors
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

revoke all on function public.bw_is_editor() from public;
grant execute on function public.bw_is_editor() to anon, authenticated;

grant insert, update, delete on public.bw_collections to authenticated;
grant insert, update, delete on public.bw_models to authenticated;
grant insert, update, delete on public.bw_projects to authenticated;
grant insert, update, delete on public.bw_gallery_items to authenticated;
grant insert, update, delete on public.bw_atelier to authenticated;
grant select, update on public.bw_leads to authenticated;

alter table public.bw_leads add column if not exists status text not null default 'new';

drop policy if exists "bw_collections_editor_all" on public.bw_collections;
create policy "bw_collections_editor_all" on public.bw_collections
  for all to authenticated
  using (public.bw_is_editor())
  with check (public.bw_is_editor());

drop policy if exists "bw_models_editor_all" on public.bw_models;
create policy "bw_models_editor_all" on public.bw_models
  for all to authenticated
  using (public.bw_is_editor())
  with check (public.bw_is_editor());

drop policy if exists "bw_projects_editor_all" on public.bw_projects;
create policy "bw_projects_editor_all" on public.bw_projects
  for all to authenticated
  using (public.bw_is_editor())
  with check (public.bw_is_editor());

drop policy if exists "bw_gallery_editor_all" on public.bw_gallery_items;
create policy "bw_gallery_editor_all" on public.bw_gallery_items
  for all to authenticated
  using (public.bw_is_editor())
  with check (public.bw_is_editor());

drop policy if exists "bw_atelier_editor_all" on public.bw_atelier;
create policy "bw_atelier_editor_all" on public.bw_atelier
  for all to authenticated
  using (public.bw_is_editor())
  with check (public.bw_is_editor());

drop policy if exists "bw_leads_editor_read" on public.bw_leads;
create policy "bw_leads_editor_read" on public.bw_leads
  for select to authenticated
  using (public.bw_is_editor());

drop policy if exists "bw_leads_editor_update" on public.bw_leads;
create policy "bw_leads_editor_update" on public.bw_leads
  for update to authenticated
  using (public.bw_is_editor())
  with check (public.bw_is_editor());
