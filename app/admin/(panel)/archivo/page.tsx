import type { Metadata } from "next";
import Link from "next/link";
import { OrderList } from "@/components/admin/order-list";
import { editorGallery } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Archivo" };

export default async function GalleryAdminPage() {
  const gallery = await editorGallery();

  return (
    <>
      <header className="cms-heading">
        <h1>Archivo</h1>
        <div className="cms-heading-actions">
          <a className="button" href="/archivo" target="_blank" rel="noopener noreferrer">
            Ver página
          </a>
          <Link className="button button-fill" href="/admin/archivo/nueva">
            Nueva pieza
          </Link>
        </div>
      </header>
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
    </>
  );
}
