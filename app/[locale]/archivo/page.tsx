import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectBoard } from "@/components/project-board";
import { listCollections, listProjects, projectsEnabled } from "@/lib/content";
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
  const enabled = await projectsEnabled();
  if (!enabled) notFound();
  const [stored, collections, locale] = await Promise.all([listProjects(), listCollections(), getLocale()]);
  const text = copy(locale);
  const collectionName = new Map(collections.map((collection) => [collection.slug, collection.name]));
  const projects =
    stored.length > 0
      ? stored.map((project) => {
          const summary = localize(locale, project.summary, project.summaryEu);
          const year = /^\d{4}$/.test(summary.trim()) ? summary.trim() : "";
          return {
            slug: project.slug,
            title: localize(locale, project.title, project.titleEu),
            year,
            location: localize(locale, project.location, project.locationEu),
            collections: (project.collectionSlugs ?? [])
              .map((slug) => collectionName.get(slug))
              .filter((name): name is string => Boolean(name))
              .join(" · "),
            imageUrl: project.imageUrl,
            imageAlt: project.imageAlt?.trim() || localize(locale, project.title, project.titleEu),
          };
        })
      : archiveProjects.map((project) => ({
          slug: project.title,
          title: project.title,
          year: project.year,
          location: locale === "eu" ? project.locationEu : project.location,
          collections: "",
          imageUrl: null,
          imageAlt: project.title,
        }));

  return (
    <main className="projects-page">
      <section className="projects-intro">
        <div>
          <p className="projects-crumb">
            <Link href={withLocale(locale, "/")}>{text.nav.home}</Link>
            <span aria-hidden="true"> / </span>
            {text.nav.projects}
          </p>
          <h1>{text.nav.projects}</h1>
        </div>
        <p>{text.projects.lede}</p>
      </section>
      <ProjectBoard
        projects={projects}
        labels={{
          showingAll: text.projects.showingAll,
          showingOne: text.projects.showingOne,
          showingSome: text.projects.showingSome,
          search: text.projects.search,
          empty: text.projects.empty,
        }}
      />
      <section className="closing">
        <h2>{text.shared.closing}</h2>
        <Link className="button button-dark" href={withLocale(locale, "/contacto")}>
          {text.shared.talkProject}
        </Link>
        <Image src="/images/sheep-mark.png" alt="" width={800} height={339} className="closing-mark" aria-hidden="true" />
      </section>
    </main>
  );
}
