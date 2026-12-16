-- Página Filosofía editable, y el interruptor de la sección.
-- philosophy_enabled nace en verdadero: la página sigue visible hasta que se apague en el CMS.
-- philosophy guarda los textos. Un campo vacío sigue mostrando el texto diseñado.
-- Pégalo en el SQL Editor de Supabase. No toca las tablas de Hauka.

alter table public.bw_atelier
  add column if not exists philosophy_enabled boolean not null default true;

alter table public.bw_atelier
  add column if not exists philosophy jsonb not null default '{}'::jsonb;
