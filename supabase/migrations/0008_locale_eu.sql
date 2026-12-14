-- Textos en euskera, junto a los de español.
-- Si un campo queda vacío, la web en vasco muestra el español.
-- Pégalo en el SQL Editor de Supabase. No toca las tablas de Hauka.

alter table public.bw_collections add column if not exists summary_eu text not null default '';
alter table public.bw_collections add column if not exists seo_title_eu text not null default '';
alter table public.bw_collections add column if not exists seo_description_eu text not null default '';

alter table public.bw_models add column if not exists summary_eu text not null default '';
alter table public.bw_models add column if not exists headline_eu text not null default '';
alter table public.bw_models add column if not exists seo_title_eu text not null default '';
alter table public.bw_models add column if not exists seo_description_eu text not null default '';

alter table public.bw_projects add column if not exists title_eu text not null default '';
alter table public.bw_projects add column if not exists summary_eu text not null default '';
alter table public.bw_projects add column if not exists location_eu text not null default '';
alter table public.bw_projects add column if not exists seo_title_eu text not null default '';
alter table public.bw_projects add column if not exists seo_description_eu text not null default '';

alter table public.bw_atelier add column if not exists tagline_eu text not null default '';
alter table public.bw_atelier add column if not exists seo_title_eu text not null default '';
alter table public.bw_atelier add column if not exists seo_description_eu text not null default '';
