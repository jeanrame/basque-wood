import type { Metadata } from "next";
import Link from "next/link";
import { editorCollections } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Acabados" };

export default async function FinishesPage() {
  const collections = await editorCollections();

  return (
    <>
      <header className="cms-heading">
        <h1>Acabados</h1>
      </header>
      <p className="cms-muted">
        Cada familia puede mostrar u ocultar los acabados. Los del catálogo de Hauka salen solos. Las referencias nuevas se añaden dentro de la colección, con tipo, nivel, código, muestra, medida e imagen.
      </p>
      <ul className="cms-list">
        {collections.map((collection) => (
          <li key={collection.slug}>
            <Link href={`/admin/colecciones/${collection.slug}`}>
              <span>
                <strong>{collection.name}</strong>
                <span>{collection.finishesEnabled === false ? "Acabados ocultos" : "Acabados visibles"}</span>
              </span>
              <span>Editar</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
