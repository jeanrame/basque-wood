import type { Metadata } from "next";
import Link from "next/link";
import { saveProjectsSectionAction } from "@/app/admin/content-actions";
import { OrderList } from "@/components/admin/order-list";
import { editorCollections, editorProjects } from "@/lib/cms/content";
import { projectsEnabled } from "@/lib/content";

export const metadata: Metadata = { title: "Proyectos" };

type PageProps = { searchParams: Promise<{ error?: string }> };

export default async function ProjectsAdminPage({ searchParams }: PageProps) {
  const { error } = await searchParams;
  const [projects, collections, enabled] = await Promise.all([
    editorProjects(),
    editorCollections(),
    projectsEnabled(),
  ]);
  const names = new Map(collections.map((collection) => [collection.slug, collection.name]));

  return (
    <>
      <header className="cms-heading">
        <h1>Proyectos</h1>
        <div className="cms-heading-actions">
          {enabled ? (
            <a className="button" href="/archivo" target="_blank" rel="noopener noreferrer">
              Ver página
            </a>
          ) : null}
          <Link className="button button-fill" href="/admin/proyectos/nueva">
            Nuevo proyecto
          </Link>
        </div>
      </header>
      <form className="cms-section-switch" action={saveProjectsSectionAction}>
        <label className="field cms-check">
          <input type="checkbox" name="projectsEnabled" defaultChecked={enabled} />
          <span>Sección visible en la web</span>
        </label>
        <p className="cms-muted">
          Desactivada, Proyectos desaparece del menú y la página pública no se abre. Los proyectos se quedan aquí.
          Para que este interruptor y las colecciones de cada proyecto se guarden, ejecuta una vez
          supabase/migrations/0009_projects_section.sql en Supabase.
        </p>
        <button className="button button-fill" type="submit">
          Guardar
        </button>
        {error ? <p className="form-note">{error}</p> : null}
      </form>
      <p className="cms-muted">Este es el listado de la página Proyectos. El orden de aquí es el de la web.</p>
      <OrderList
        kind="projects"
        emptyLabel="Todavía no hay proyectos."
        rows={projects.map((project) => ({
          id: project.slug,
          href: `/admin/proyectos/${project.slug}`,
          title: project.title,
          meta: [project.location, ...(project.collectionSlugs ?? []).map((slug) => names.get(slug) ?? slug)]
            .filter(Boolean)
            .join(" · ") || undefined,
          status: project.published === false ? "Borrador" : "Visible",
        }))}
      />
    </>
  );
}
