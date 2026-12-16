"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

export type ProjectCard = {
  slug: string;
  title: string;
  year: string;
  location: string;
  collections: string;
  imageUrl: string | null;
  imageAlt: string;
};

type Labels = {
  showingAll: string;
  showingOne: string;
  showingSome: string;
  search: string;
  empty: string;
};

export function ProjectBoard({ projects, labels }: { projects: ProjectCard[]; labels: Labels }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    if (!needle) return projects;
    return projects.filter((project) =>
      `${project.title} ${project.year} ${project.location} ${project.collections}`.toLocaleLowerCase().includes(needle),
    );
  }, [projects, query]);
  const photos = filtered.filter((project) => project.imageUrl);
  const listed = filtered.filter((project) => !project.imageUrl);

  const status = !query.trim()
    ? labels.showingAll
    : filtered.length === 1
      ? labels.showingOne
      : labels.showingSome.replace("{count}", String(filtered.length));

  return (
    <div className="project-board">
      <div className="project-tools">
        <p>{status}</p>
        <input
          className="project-search"
          type="search"
          value={query}
          placeholder={labels.search}
          aria-label={labels.search}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>
      {filtered.length === 0 ? <p className="project-empty">{labels.empty}</p> : null}
      {photos.length > 0 ? (
        <ul className="project-grid">
          {photos.map((project) => {
            const detail = [project.year, project.location, project.collections].filter(Boolean).join(" · ");
            return (
              <li key={project.slug}>
                <article className="project-card">
                  <Image
                    src={project.imageUrl || ""}
                    alt={project.imageAlt || project.title}
                    fill
                    sizes="(max-width: 860px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  />
                  <div className="project-card-caption">
                    <span className="project-card-title">{project.title}</span>
                    {detail ? <span className="project-card-place">{detail}</span> : null}
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      ) : null}
      {listed.length > 0 ? (
        <ul className="project-list">
          {listed.map((project) => (
            <li key={project.slug}>
              <div>
                <span className="project-name">{project.title}</span>
                {project.year ? <span className="project-year">{project.year}</span> : null}
                {project.collections ? <span className="project-year">{project.collections}</span> : null}
              </div>
              {project.location ? <span className="project-place">{project.location}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
