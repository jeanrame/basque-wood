-- Roles del panel: administrador, editor y lector.
-- Quien ya estaba autorizado queda como administrador.
-- No lee ni modifica las tablas del cotizador ni del catálogo.

alter table public.bw_editors add column if not exists role text;
alter table public.bw_editors add column if not exists active boolean;

update public.bw_editors set role = 'admin' where role is null;
update public.bw_editors set active = true where active is null;

alter table public.bw_editors alter column role set default 'editor';
alter table public.bw_editors alter column role set not null;
alter table public.bw_editors alter column active set default true;
alter table public.bw_editors alter column active set not null;

alter table public.bw_editors drop constraint if exists bw_editors_role_check;
alter table public.bw_editors
  add constraint bw_editors_role_check check (role in ('admin', 'editor', 'viewer'));

create or replace function public.bw_editor_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role
  from public.bw_editors
  where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    and active = true
  limit 1;
$$;

create or replace function public.bw_is_member()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.bw_editor_role() is not null;
$$;

create or replace function public.bw_is_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.bw_editor_role() in ('admin', 'editor');
$$;

create or replace function public.bw_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.bw_editor_role() = 'admin';
$$;

revoke all on function public.bw_editor_role() from public;
revoke all on function public.bw_is_member() from public;
revoke all on function public.bw_is_admin() from public;
grant execute on function public.bw_editor_role() to anon, authenticated;
grant execute on function public.bw_is_member() to anon, authenticated;
grant execute on function public.bw_is_admin() to anon, authenticated;

grant update on public.bw_editors to authenticated;

drop policy if exists "bw_editors_read_self" on public.bw_editors;
drop policy if exists "bw_editors_read_editors" on public.bw_editors;
drop policy if exists "bw_editors_read" on public.bw_editors;
create policy "bw_editors_read" on public.bw_editors
  for select to authenticated
  using (
    public.bw_is_admin()
    or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists "bw_editors_insert" on public.bw_editors;
create policy "bw_editors_insert" on public.bw_editors
  for insert to authenticated
  with check (public.bw_is_admin());

drop policy if exists "bw_editors_update" on public.bw_editors;
create policy "bw_editors_update" on public.bw_editors
  for update to authenticated
  using (public.bw_is_admin())
  with check (public.bw_is_admin());

drop policy if exists "bw_editors_delete" on public.bw_editors;
create policy "bw_editors_delete" on public.bw_editors
  for delete to authenticated
  using (
    public.bw_is_admin()
    and lower(email) <> lower(coalesce(auth.jwt() ->> 'email', ''))
  );

drop policy if exists "bw_collections_member_read" on public.bw_collections;
create policy "bw_collections_member_read" on public.bw_collections
  for select to authenticated
  using (public.bw_is_member());

drop policy if exists "bw_models_member_read" on public.bw_models;
create policy "bw_models_member_read" on public.bw_models
  for select to authenticated
  using (public.bw_is_member());

drop policy if exists "bw_projects_member_read" on public.bw_projects;
create policy "bw_projects_member_read" on public.bw_projects
  for select to authenticated
  using (public.bw_is_member());

drop policy if exists "bw_gallery_member_read" on public.bw_gallery_items;
create policy "bw_gallery_member_read" on public.bw_gallery_items
  for select to authenticated
  using (public.bw_is_member());

drop policy if exists "bw_atelier_member_read" on public.bw_atelier;
create policy "bw_atelier_member_read" on public.bw_atelier
  for select to authenticated
  using (public.bw_is_member());

drop policy if exists "bw_model_images_member_read" on public.bw_model_images;
create policy "bw_model_images_member_read" on public.bw_model_images
  for select to authenticated
  using (public.bw_is_member());

drop policy if exists "bw_leads_member_read" on public.bw_leads;
create policy "bw_leads_member_read" on public.bw_leads
  for select to authenticated
  using (public.bw_is_member());
