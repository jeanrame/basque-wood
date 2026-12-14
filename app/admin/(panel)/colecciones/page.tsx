import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { editorCollections } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Colecciones" };

export default async function CollectionsAdminPage() {
  const collections = await editorCollections();

  return (
    <>
      <header className="cms-heading">
        <h1>Colecciones</h1>
        <div className="cms-heading-actions">
          <a className="button" href="/colecciones" target="_blank" rel="noopener noreferrer">
            Ver página
          </a>
          <Link className="button button-fill" href="/admin/colecciones/nueva">
            Nueva colección
          </Link>
        </div>
      </header>
      <p className="cms-muted">Este mismo orden es el de la portada. Lo de arriba se ve primero.</p>
      <OrderList
        kind="collections"
        emptyLabel="Todavía no hay colecciones."
        rows={collections.map((collection) => ({
          id: collection.slug,
          href: `/admin/colecciones/${collection.slug}`,
          title: collection.name,
            status: collection.published === false ? "Borrador" : "Visible",
            meta: collection.finishesEnabled === false ? "Acabados ocultos" : "Acabados visibles",
          publicHref: collection.published === false ? undefined : `/colecciones/${collection.slug}`,
        }))}
      />
    </>
  );
}
