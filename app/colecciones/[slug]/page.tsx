import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCollection, listModels } from "@/lib/content";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollection(slug);
  return { title: collection?.name ?? "Colección" };
}

export default async function CollectionPage({ params }: PageProps) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();
  const models = await listModels(collection.slug);

  return (
    <main>
      <section className="split">
        <div>
          <Link className="button button-line back" href="/colecciones">
            Volver a colecciones →
          </Link>
          <p className="eyebrow">Colección / {models.length} modelos</p>
          <h1 className="display">{collection.name}</h1>
          <p className="lede wide">{collection.summary}</p>
          <p className="model-names">{models.map((model) => model.name).join(" · ")}</p>
        </div>
        <Image
          src={collection.imageUrl}
          alt=""
          width={672}
          height={470}
          className="portrait"
          priority
        />
      </section>

      <section className="section">
        <p className="section-label">Explorar los modelos</p>
        <div className="model-grid">
          {models.map((model) => (
            <article key={model.slug} className="model-card">
              <Image src={model.imageUrl} alt="" width={652} height={400} />
              <h2>{model.name}</h2>
              <p>{model.summary}</p>
              <Link className="button button-card" href={`/colecciones/${collection.slug}/${model.slug}`}>
                Ver ficha de {model.name} →
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
