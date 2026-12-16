-- Interruptor de la sección Proyectos, y las colecciones de cada proyecto.
-- projects_enabled nace en falso: la sección no se ve en la web hasta que se active en el CMS.
-- collection_slugs guarda una o varias colecciones (el slug, no el nombre).
-- Pégalo en el SQL Editor de Supabase. No toca las tablas de Hauka.

alter table public.bw_atelier
  add column if not exists projects_enabled boolean not null default false;

alter table public.bw_projects
  add column if not exists collection_slugs text[] not null default '{}';
