import type { Metadata } from "next";
import { listGallery, listProjects } from "@/lib/content";

export const metadata: Metadata = { title: "Archivo" };

export default async function ArchivePage() {
  const [gallery, projects] = await Promise.all([listGallery(), listProjects()]);
  const isEmpty = gallery.length === 0 && projects.length === 0;

  return (
    <main className="interior">
      <p className="eyebrow">Basque Wood / Archivo</p>
      <h1>Archivo</h1>
      {isEmpty ? (
        <p className="empty">
          Las piezas y los proyectos publicados aparecerán aquí cuando estén en el contenido del
          sitio.
        </p>
      ) : (
        <ul className="model-list">
          {projects.map((project) => (
            <li key={project.slug}>{project.title}</li>
          ))}
          {gallery.map((item) => (
            <li key={item.slug}>{item.title}</li>
          ))}
        </ul>
      )}
    </main>
  );
}
