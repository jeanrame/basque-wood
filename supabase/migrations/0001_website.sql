-- Tablas del sitio Basque Wood.
-- El prefijo bw_ las separa del cotizador que ya vive en este proyecto.
-- Este script no lee, modifica ni borra ninguna otra tabla.
--
-- Cómo conectarlo:
-- 1. Pega este archivo en el SQL Editor de Supabase y ejecútalo.
-- 2. Copia la URL del proyecto y la anon key (no la service_role) a .env.local:
--      NEXT_PUBLIC_SUPABASE_URL=
--      NEXT_PUBLIC_SUPABASE_ANON_KEY=
-- 3. Reinicia el sitio. Si esas variables existen, el contenido sale de aquí.
--    Si faltan, el sitio sigue con el contenido local del repositorio.
--
-- Antes de publicar la anon key, activa RLS en las tablas del cotizador.
-- La anon key viaja en el navegador y solo debe poder leer lo que este script permite.

create table if not exists public.bw_collections (
  slug text primary key,
  name text not null,
  summary text not null,
  image_url text not null,
  sort_order integer not null default 0,
  published boolean not null default true,
  image_alt text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.bw_models (
  slug text primary key,
  collection_slug text not null references public.bw_collections (slug),
  name text not null,
  summary text not null default '',
  headline text not null default '',
  image_url text not null default '',
  image_alt text not null default '',
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.bw_projects (
  slug text primary key,
  title text not null,
  summary text not null default '',
  image_url text,
  image_alt text not null default '',
  location text,
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.bw_gallery_items (
  slug text primary key,
  title text not null,
  image_url text not null,
  image_alt text not null default '',
  collection_slug text references public.bw_collections (slug),
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.bw_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  project_type text,
  role_detail text,
  region text,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.bw_atelier (
  id integer primary key default 1 check (id = 1),
  company text not null,
  address_line_1 text not null,
  address_line_2 text not null,
  phone text not null,
  phone_href text not null,
  email_europe text not null,
  email_latam text not null,
  tagline text not null
);

alter table public.bw_collections enable row level security;
alter table public.bw_models enable row level security;
alter table public.bw_projects enable row level security;
alter table public.bw_gallery_items enable row level security;
alter table public.bw_leads enable row level security;
alter table public.bw_atelier enable row level security;

grant select on public.bw_collections, public.bw_models, public.bw_projects, public.bw_gallery_items, public.bw_atelier to anon, authenticated;
grant insert on public.bw_leads to anon, authenticated;

drop policy if exists "bw_collections_public_read" on public.bw_collections;
create policy "bw_collections_public_read" on public.bw_collections for select to anon, authenticated using (published = true);

drop policy if exists "bw_models_public_read" on public.bw_models;
create policy "bw_models_public_read" on public.bw_models for select to anon, authenticated using (published = true);

drop policy if exists "bw_projects_public_read" on public.bw_projects;
create policy "bw_projects_public_read" on public.bw_projects for select to anon, authenticated using (published = true);

drop policy if exists "bw_gallery_public_read" on public.bw_gallery_items;
create policy "bw_gallery_public_read" on public.bw_gallery_items for select to anon, authenticated using (published = true);

drop policy if exists "bw_atelier_public_read" on public.bw_atelier;
create policy "bw_atelier_public_read" on public.bw_atelier for select to anon, authenticated using (true);

drop policy if exists "bw_leads_public_insert" on public.bw_leads;
create policy "bw_leads_public_insert" on public.bw_leads for insert to anon, authenticated with check (true);

insert into public.bw_collections (slug, name, summary, image_url, sort_order)
values
  ('insignia', 'Insignia', 'La expresión de nuestra identidad.', '/images/collection-insignia.jpg', 1),
  ('esenciales', 'Esenciales', 'Lo esencial encuentra su lugar.', '/images/collection-esenciales.jpg', 2),
  ('clasicas', 'Clásicas', 'Una mirada que permanece.', '/images/collection-clasicas.jpg', 3)
on conflict (slug) do nothing;

insert into public.bw_models (slug, collection_slug, name, summary, headline, image_url, sort_order)
values
  ('zura', 'insignia', 'Zura', 'La madera y su historia como protagonistas.', 'Donde la madera cobra vida y el diseño trasciende el tiempo.', '/images/collection-insignia.jpg', 1),
  ('arima', 'insignia', 'Arima', 'Modelo de la colección Insignia.', '', '/images/collection-insignia.jpg', 2),
  ('ferro', 'insignia', 'Ferro', 'Modelo de la colección Insignia.', '', '/images/collection-insignia.jpg', 3),
  ('oreka', 'insignia', 'Oreka', 'Modelo de la colección Insignia.', '', '/images/collection-insignia.jpg', 4),
  ('ondas', 'insignia', 'Ondas', 'Modelo de la colección Insignia.', '', '/images/collection-insignia.jpg', 5),
  ('aran', 'insignia', 'Arán', 'Modelo de la colección Insignia.', '', '/images/collection-insignia.jpg', 6),
  ('nemi', 'esenciales', 'Nemi', 'Modelo de la colección Esenciales.', '', '/images/collection-esenciales.jpg', 1),
  ('addi', 'esenciales', 'Addi', 'Modelo de la colección Esenciales.', '', '/images/collection-esenciales.jpg', 2),
  ('lua', 'clasicas', 'Lua', 'Modelo de la colección Clásicas.', '', '/images/collection-clasicas.jpg', 1),
  ('siena', 'clasicas', 'Siena', 'Modelo de la colección Clásicas.', '', '/images/collection-clasicas.jpg', 2),
  ('alma', 'clasicas', 'Alma', 'Modelo de la colección Clásicas.', '', '/images/collection-clasicas.jpg', 3),
  ('naroa', 'clasicas', 'Naroa', 'Modelo de la colección Clásicas.', '', '/images/collection-clasicas.jpg', 4)
on conflict (slug) do nothing;

insert into public.bw_gallery_items (slug, title, image_url, collection_slug, sort_order)
values
  ('insignia', 'Insignia', '/images/collection-insignia.jpg', 'insignia', 1),
  ('madera-natural', 'Madera natural', '/images/material-wood.jpg', null, 2),
  ('esenciales', 'Esenciales', '/images/collection-esenciales.jpg', 'esenciales', 3),
  ('lacas', 'Lacas tacto seda', '/images/material-lacquer.jpg', null, 4),
  ('oficio', 'Oficio', '/images/philosophy-wood.jpg', null, 5),
  ('clasicas', 'Clásicas', '/images/collection-clasicas.jpg', 'clasicas', 6),
  ('recuperadas', 'Maderas recuperadas', '/images/material-reclaimed.jpg', null, 7),
  ('laton', 'Latón patinado', '/images/material-brass.jpg', null, 8)
on conflict (slug) do nothing;

insert into public.bw_atelier (
  id, company, address_line_1, address_line_2, phone, phone_href, email_europe, email_latam, tagline
)
values (
  1,
  'BASQUE WOOD & Design S.L.',
  'Ctra. Ansoáin, 17',
  'Ansoáin, 31013 Navarra, España',
  '+34 948 468541',
  'tel:+34948468541',
  'proyectos@basquewood.eu',
  'latam@basquewood.eu',
  'Cocinas de madera a medida desde el corazón del País Vasco y Navarra. Diseño contemporáneo y oficio artesanal.'
)
on conflict (id) do nothing;
