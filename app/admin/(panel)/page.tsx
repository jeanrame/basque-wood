import type { Metadata } from "next";
import Link from "next/link";
import { editorCollections, editorGallery, editorLeads, editorModels, editorProjects } from "@/lib/cms/content";
import { requireEditor } from "@/lib/cms/session";

export const metadata: Metadata = { title: "Dashboard" };

function displayName(email: string) {
  const local = email.split("@")[0] ?? email;
  return local.replace(/[._-]+/g, " ").replace(/\b\p{L}/gu, (letter) => letter.toUpperCase());
}

export default async function DashboardPage() {
  const session = await requireEditor();
  const [collections, models, gallery, projects, leads] = await Promise.all([
    editorCollections(),
    editorModels(),
    editorGallery(),
    editorProjects(),
    editorLeads(),
  ]);
  const fresh = leads.filter((lead) => lead.status === "new");
  const drafts = [
    ...collections.filter((item) => item.published === false).map((item) => item.name),
    ...models.filter((item) => item.published === false).map((item) => item.name),
    ...gallery.filter((item) => item.published === false).map((item) => item.title),
    ...projects.filter((item) => item.published === false).map((item) => item.title),
  ];

  return (
    <>
      <h1>Hola, {displayName(session.email)}</h1>
      <p className="cms-kicker">Resumen del sitio</p>
      <p className="cms-muted">
        {session.mode === "supabase"
          ? "Colecciones, modelos, archivo, leads y fotos se guardan en tu proyecto de Supabase. El catálogo técnico sigue en la base de Hauka."
          : "Tu proyecto de Supabase ya está enlazado. Hasta que existan las tablas del sitio, los cambios se guardan en este equipo."}
      </p>
      <section className="cms-panel">
        <header>
          <h2>Leads nuevos</h2>
          <Link href="/admin/leads?status=new">Bandeja →</Link>
        </header>
        {fresh.length === 0 ? (
          <p>Sin leads nuevos.</p>
        ) : (
          <ul className="cms-list">
            {fresh.slice(0, 5).map((lead) => (
              <li key={lead.id}>
                <Link href="/admin/leads?status=new">
                  <strong>{lead.name}</strong>
                  <span>{lead.projectType || lead.email}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="cms-panel">
        <header>
          <h2>Borradores pendientes</h2>
          <Link href="/admin/contenido">Contenido →</Link>
        </header>
        {drafts.length === 0 ? <p>No hay borradores.</p> : <p>{drafts.join(" · ")}</p>}
      </section>
      <section className="cms-panel">
        <header>
          <h2>Contenido publicado</h2>
        </header>
        <p>
          {collections.length} colecciones · {models.length} modelos · {gallery.length} piezas de archivo ·{" "}
          {projects.length} proyectos
        </p>
      </section>
    </>
  );
}
