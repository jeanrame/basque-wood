import type { Metadata } from "next";
import Link from "next/link";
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
      {projects.length === 0 ? (
        <p>Todavía no hay proyectos.</p>
      ) : (
        <ul className="cms-list">
          {projects.map((project) => (
            <li key={project.slug}>
              <Link href={`/admin/proyectos/${project.slug}`}>
                <strong>{project.title}</strong>
                <span>{project.published === false ? "Borrador" : project.location || "Visible"}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
