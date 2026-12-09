-- Texto de las fotos y las dos respuestas nuevas del formulario.
-- Seguro de volver a ejecutar: no toca tablas del cotizador.

alter table public.bw_collections add column if not exists image_alt text not null default '';
alter table public.bw_models add column if not exists image_alt text not null default '';
alter table public.bw_projects add column if not exists image_alt text not null default '';
alter table public.bw_gallery_items add column if not exists image_alt text not null default '';
alter table public.bw_leads add column if not exists region text;
alter table public.bw_leads add column if not exists role_detail text;
