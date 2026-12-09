import type { Metadata } from "next";
import Link from "next/link";
import { editorCollections } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Colecciones" };

export default async function CollectionsAdminPage() {
  const collections = await editorCollections();

  return (
    <>
      <header className="cms-heading">
        <h1>Colecciones</h1>
        <Link className="button button-fill" href="/admin/colecciones/nueva">
          Nueva colección
        </Link>
      </header>
      <ul className="cms-list">
        {collections.map((collection) => (
          <li key={collection.slug}>
            <Link href={`/admin/colecciones/${collection.slug}`}>
              <strong>{collection.name}</strong>
              <span>{collection.published === false ? "Borrador" : "Visible"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
