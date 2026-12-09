import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { listCollections, listModels } from "@/lib/content";
import { pageMeta, photoAlt } from "@/lib/site";

export const metadata = pageMeta(
  "Colecciones de cocinas",
  "Tres colecciones de cocinas de madera a medida: Insignia, Esenciales y Clásicas. Basque Wood, Navarra.",
  "/colecciones",
);

export default async function CollectionsPage() {
  const [collections, models] = await Promise.all([listCollections(), listModels()]);

  return (
    <main>
      <section className="interior tight">
        <p className="eyebrow">Basque Wood / Colecciones</p>
        <h1 className="display">
          Tres miradas.
          <br />
          Una misma esencia.
        </h1>
      </section>
      <div className="collection-rows">
        {collections.map((collection, index) => {
          const names = models
            .filter((model) => model.collectionSlug === collection.slug)
            .map((model) => model.name);
          return (
            <article key={collection.slug} className="collection-row">
              <Image
                src={collection.imageUrl}
                alt={photoAlt(collection.imageAlt, `Cocina de la colección ${collection.name}`)}
                width={650}
                height={420}
              />
              <div>
                <p className="eyebrow">
                  {String(index + 1).padStart(2, "0")} / Colección
                </p>
                <h2>{collection.name}</h2>
                <p>{collection.summary}</p>
                <p className="model-names">{names.join(" · ")}</p>
                <Link className="button button-line" href={`/colecciones/${collection.slug}`}>
                  Explorar {collection.name} →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
