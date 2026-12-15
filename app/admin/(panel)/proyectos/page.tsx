import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { editorProjects } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Proyectos" };

export default async function ProjectsAdminPage() {
  const projects = await editorProjects();

  return (
    <>
      <header className="cms-heading">
        <h1>Proyectos</h1>
        <div className="cms-heading-actions">
          <a className="button" href="/archivo" target="_blank" rel="noopener noreferrer">
            Ver página
          </a>
          <Link className="button button-fill" href="/admin/proyectos/nueva">
            Nuevo proyecto
          </Link>
        </div>
      </header>
      <p className="cms-muted">Este es el listado de la página Proyectos. El orden de aquí es el de la web.</p>
      <OrderList
        kind="projects"
        emptyLabel="Todavía no hay proyectos."
        rows={projects.map((project) => ({
          id: project.slug,
          href: `/admin/proyectos/${project.slug}`,
          title: project.title,
          meta: project.location || undefined,
          status: project.published === false ? "Borrador" : "Visible",
        }))}
      />
    </>
  );
}
