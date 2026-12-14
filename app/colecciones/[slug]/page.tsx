import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { getCollection, listModels } from "@/lib/content";
import { familyLine } from "@/lib/content/public-copy";
import { pageMeta, photoAlt } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) return { title: "Colección" };
  return pageMeta(
    collection.seoTitle?.trim() || `Colección ${collection.name}`,
    collection.seoDescription?.trim() ||
      `${familyLine(collection.slug, collection.summary)} Cocinas de madera de la colección ${collection.name}, Basque Wood.`,
    `/colecciones/${collection.slug}`,
    collection.imageUrl,
  );
}

export default async function CollectionPage({ params }: PageProps) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();
  const models = await listModels(collection.slug);

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Inicio", item: "/" },
            { "@type": "ListItem", position: 2, name: "Familias", item: "/colecciones" },
            { "@type": "ListItem", position: 3, name: collection.name, item: `/colecciones/${collection.slug}` },
          ],
        }}
      />
      <section className="split">
        <div>
          <Link className="button button-line back" href="/colecciones">
            Volver a familias →
          </Link>
          <p className="eyebrow">Colección / {models.length} modelos</p>
          <h1 className="display">{collection.name}</h1>
          <p className="lede wide">{familyLine(collection.slug, collection.summary)}</p>
          <p className="model-names">{models.map((model) => model.name).join(" · ")}</p>
        </div>
        <Image
          src={collection.imageUrl}
          alt={photoAlt(collection.imageAlt, `Cocina de la colección ${collection.name}`)}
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
              <Image
                src={model.imageUrl}
                alt={photoAlt(model.imageAlt, `Cocina ${model.name} de la colección ${collection.name}`)}
                width={652}
                height={400}
              />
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
