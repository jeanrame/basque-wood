import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { editorCollections, editorGallery, editorModels, editorProjects } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Contenido" };

export default async function ContentIndexPage() {
  const [collections, models, gallery, projects] = await Promise.all([
    editorCollections(),
    editorModels(),
    editorGallery(),
    editorProjects(),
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
        <h2>Archivo</h2>
        <OrderList
          kind="gallery"
          emptyLabel="Todavía no hay piezas."
          rows={gallery.map((item) => ({
            id: item.slug,
            href: `/admin/archivo/${item.slug}`,
            title: item.title,
            status: item.published === false ? "Borrador" : "Visible",
            publicHref: item.published === false ? undefined : "/archivo",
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
            status: project.published === false ? "Borrador" : "Visible",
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
