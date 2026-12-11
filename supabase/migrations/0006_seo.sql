alter table public.bw_collections add column if not exists seo_title text not null default '';
alter table public.bw_collections add column if not exists seo_description text not null default '';

alter table public.bw_models add column if not exists seo_title text not null default '';
alter table public.bw_models add column if not exists seo_description text not null default '';

alter table public.bw_projects add column if not exists seo_title text not null default '';
alter table public.bw_projects add column if not exists seo_description text not null default '';

alter table public.bw_gallery_items add column if not exists seo_title text not null default '';
alter table public.bw_gallery_items add column if not exists seo_description text not null default '';

alter table public.bw_atelier add column if not exists seo_title text not null default '';
alter table public.bw_atelier add column if not exists seo_description text not null default '';
alter table public.bw_atelier add column if not exists share_image text not null default '';
