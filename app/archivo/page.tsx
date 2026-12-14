import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { listProjects } from "@/lib/content";
import { archiveProjects } from "@/lib/content/public-copy";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "Proyectos",
  "Proyectos de Basque Wood: cocinas de madera que convierten una idea en un espacio con carácter.",
  "/archivo",
  "/images/archivo-hero.jpg",
);

export default async function ArchivePage() {
  const stored = await listProjects();
  const projects =
    stored.length > 0
      ? stored.map((project) => {
          const year = /^\d{4}$/.test(project.summary.trim()) ? project.summary.trim() : "";
          return {
            title: project.title,
            year,
            note: year ? "" : project.summary,
            location: project.location ?? "",
          };
        })
      : archiveProjects.map((project) => ({ ...project, note: "" }));

  return (
    <main>
      <section className="archive-hero">
        <div>
          <p className="eyebrow">Basque Wood / Proyectos</p>
          <h1 className="display">
            Proyectos que
            <br />
            inspiran. Madera que
            <br />
            transforma.
          </h1>
          <p className="lede wide">
            En Basque Wood, convertimos cada idea en un espacio con carácter. Explora nuestros
            proyectos y descubre cómo la madera aporta calidez, personalidad y belleza a cada
            rincón.
          </p>
        </div>
        <Image
          src="/images/archivo-hero.jpg"
          alt="Cocina de madera con isla de mármol, vitrinas iluminadas y ventana al patio."
          width={640}
          height={420}
          priority
        />
      </section>
      <ul className="project-list">
        {projects.map((project) => (
          <li key={project.title}>
            <div>
              <span className="project-name">{project.title}</span>
              {project.year ? <span className="project-year">{project.year}</span> : null}
              {project.note ? <span className="project-year">{project.note}</span> : null}
            </div>
            {project.location ? <span className="project-place">{project.location}</span> : null}
          </li>
        ))}
      </ul>
      <section className="closing">
        <h2>Tu forma de vivir, nuestro punto de partida.</h2>
        <Link className="button button-dark" href="/contacto">
          Hablemos de tu proyecto →
        </Link>
        <Image src="/images/sheep-pair.jpg" alt="" width={310} height={132} className="closing-mark" aria-hidden="true" />
      </section>
    </main>
  );
}
