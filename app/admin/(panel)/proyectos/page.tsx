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
        <Link className="button button-fill" href="/admin/proyectos/nueva">
          Nuevo proyecto
        </Link>
      </header>
      <p className="cms-muted">El orden queda guardado para cuando estos proyectos se muestren en el sitio.</p>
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
