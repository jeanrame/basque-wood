import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { editorCollections, editorModels } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Modelos" };

export default async function ModelsAdminPage() {
  const [models, collections] = await Promise.all([editorModels(), editorCollections()]);
  const names = new Map(collections.map((collection) => [collection.slug, collection.name]));

  return (
    <>
      <header className="cms-heading">
        <h1>Modelos</h1>
        <div className="cms-heading-actions">
          <a className="button" href="/colecciones" target="_blank" rel="noopener noreferrer">
            Ver página
          </a>
          <Link className="button button-fill" href="/admin/modelos/nueva">
            Nuevo modelo
          </Link>
        </div>
      </header>
      <OrderList
        kind="models"
        emptyLabel="Todavía no hay modelos."
        rows={models.map((model) => ({
          id: model.slug,
          href: `/admin/modelos/${model.slug}`,
          title: model.name,
          meta: names.get(model.collectionSlug) ?? model.collectionSlug,
          status: model.published === false ? "Borrador" : "Visible",
          publicHref:
            model.published === false ? undefined : `/colecciones/${model.collectionSlug}/${model.slug}`,
        }))}
      />
    </>
  );
}
