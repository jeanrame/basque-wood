import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { listCollections } from "@/lib/content";

export const metadata: Metadata = { title: "Colecciones" };

export default async function CollectionsPage() {
  const collections = await listCollections();

  return (
    <main className="interior">
      <p className="eyebrow">Basque Wood / Colecciones</p>
      <h1>Tres miradas. Una misma esencia.</h1>
      <div className="collection-grid">
        {collections.map((collection) => (
          <article key={collection.slug} className="collection-card">
            <Image src={collection.imageUrl} alt="" width={429} height={300} sizes="(max-width: 1100px) 100vw, 33vw" />
            <h2>{collection.name}</h2>
            <p>{collection.summary}</p>
            <Link className="button button-card" href={`/colecciones/${collection.slug}`}>
              Explorar {collection.name} →
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
