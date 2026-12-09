import type { Metadata } from "next";
import Link from "next/link";
import { editorCollections, editorModels } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Modelos" };

export default async function ModelsAdminPage() {
  const [models, collections] = await Promise.all([editorModels(), editorCollections()]);
  const names = new Map(collections.map((collection) => [collection.slug, collection.name]));

  return (
    <>
      <header className="cms-heading">
        <h1>Modelos</h1>
        <Link className="button button-fill" href="/admin/modelos/nueva">
          Nuevo modelo
        </Link>
      </header>
      <ul className="cms-list">
        {models.map((model) => (
          <li key={model.slug}>
            <Link href={`/admin/modelos/${model.slug}`}>
              <strong>{model.name}</strong>
              <span>
                {names.get(model.collectionSlug) ?? model.collectionSlug}
                {model.published === false ? " · Borrador" : ""}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
