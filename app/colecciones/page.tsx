import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { listCollections, listModels } from "@/lib/content";
import { familyLine } from "@/lib/content/public-copy";
import { pageMeta, photoAlt } from "@/lib/site";

export const metadata = pageMeta(
  "Familias",
  "Tres familias de cocinas de madera a medida: Insignia, Esenciales y Clásicas. Basque Wood, Navarra.",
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
        <p className="lede wide">
          Explora nuestras líneas de mobiliario de cocina a medida y descubre el estilo que mejor se
          adapta a tu proyecto de vivienda o interiorismo.
        </p>
      </section>
      <div className="collection-rows">
        {collections.map((collection, index) => {
          const names = models
            .filter((model) => model.collectionSlug === collection.slug)
            .map((model) => model.name);
          return (
            <article
              key={collection.slug}
              className={index % 2 === 0 ? "collection-row is-light" : "collection-row is-dark"}
            >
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
                <p>{familyLine(collection.slug, collection.summary)}</p>
                <p className="model-names">{names.join(" · ")}</p>
                <Link className="button button-line" href={`/colecciones/${collection.slug}`}>
                  Descubrir {collection.name} →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
