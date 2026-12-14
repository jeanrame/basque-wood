import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { listProjects } from "@/lib/content";
import { archiveProjects } from "@/lib/content/public-copy";
import { localize, withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/locale";
import { pageMeta } from "@/lib/site";

export async function generateMetadata() {
  const locale = await getLocale();
  const text = copy(locale);
  return pageMeta(text.projects.title, text.projects.description, "/archivo", "/images/archivo-hero.jpg", locale);
}

export default async function ArchivePage() {
  const [stored, locale] = await Promise.all([listProjects(), getLocale()]);
  const text = copy(locale);
  const projects =
    stored.length > 0
      ? stored.map((project) => {
          const summary = localize(locale, project.summary, project.summaryEu);
          const year = /^\d{4}$/.test(project.summary.trim()) ? project.summary.trim() : "";
          return {
            title: localize(locale, project.title, project.titleEu),
            year,
            note: year ? "" : summary,
            location: localize(locale, project.location, project.locationEu),
          };
        })
      : archiveProjects.map((project) => ({
          title: project.title,
          year: project.year,
          note: "",
          location: locale === "eu" ? project.locationEu : project.location,
        }));

  return (
    <main>
      <section className="archive-hero">
        <div>
          <p className="eyebrow">{text.projects.eyebrow}</p>
          <h1 className="display">
            {text.projects.line1}
            <br />
            {text.projects.line2}
            <br />
            {text.projects.line3}
          </h1>
          <p className="lede wide">{text.projects.lede}</p>
        </div>
        <Image
          src="/images/archivo-hero.jpg"
          alt={text.projects.heroAlt}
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
        <h2>{text.shared.closing}</h2>
        <Link className="button button-dark" href={withLocale(locale, "/contacto")}>
          {text.shared.talkProject}
        </Link>
        <Image src="/images/sheep-pair.jpg" alt="" width={310} height={132} className="closing-mark" aria-hidden="true" />
      </section>
    </main>
  );
}
