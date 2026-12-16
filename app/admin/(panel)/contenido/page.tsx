import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { editorCollections, editorModels, editorProjects } from "@/lib/cms/content";
import { projectsEnabled } from "@/lib/content";

export const metadata: Metadata = { title: "Contenido" };

export default async function ContentIndexPage() {
  const [collections, models, projects, section] = await Promise.all([
    editorCollections(),
    editorModels(),
    editorProjects(),
    projectsEnabled(),
  ]);
  const names = new Map(collections.map((collection) => [collection.slug, collection.name]));

  return (
    <>
      <header className="cms-heading">
        <h1>Contenido</h1>
        <a className="button" href="/" target="_blank" rel="noopener noreferrer">
          Ver página
        </a>
      </header>
      <p className="cms-muted">
        El orden de cada lista es el mismo que en su sección. En la portada, las colecciones salen en este orden.
      </p>
      <section className="cms-order-block">
        <h2>Colecciones en el inicio</h2>
        <OrderList
          kind="collections"
          emptyLabel="Todavía no hay colecciones."
          rows={collections.map((collection) => ({
            id: collection.slug,
            href: `/admin/colecciones/${collection.slug}`,
            title: collection.name,
            status: collection.published === false ? "Borrador" : "Visible",
            publicHref: collection.published === false ? undefined : `/colecciones/${collection.slug}`,
          }))}
        />
      </section>
      <section className="cms-order-block">
        <h2>Modelos</h2>
        <OrderList
          kind="models"
          emptyLabel="Todavía no hay modelos."
          rows={models.map((model) => ({
            id: model.slug,
            href: `/admin/modelos/${model.slug}`,
            title: model.name,
            meta: names.get(model.collectionSlug) ?? model.collectionSlug,
            status: model.published === false ? "Borrador" : "Visible",
            publicHref: model.published === false ? undefined : `/colecciones/${model.collectionSlug}/${model.slug}`,
          }))}
        />
      </section>
      <section className="cms-order-block">
        <h2>Proyectos</h2>
        <OrderList
          kind="projects"
          emptyLabel="Todavía no hay proyectos."
          rows={projects.map((project) => ({
            id: project.slug,
            href: `/admin/proyectos/${project.slug}`,
            title: project.title,
            meta: project.location || undefined,
            status: project.published === false ? "Borrador" : "Visible",
            publicHref: project.published === false || !section ? undefined : "/archivo",
          }))}
        />
      </section>
      <p className="cms-muted">
        <Link href="/admin/atelier">Datos de contacto</Link>
        {" · "}
        <Link href="/admin/acabados">Catálogo técnico</Link>
      </p>
    </>
  );
}
