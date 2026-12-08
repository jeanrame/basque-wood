import Image from "next/image";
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
    <main className="interior">
      <p className="eyebrow">Basque Wood / {collection.name}</p>
      <h1>{collection.name}</h1>
      <Image
        src={collection.imageUrl}
        alt=""
        width={960}
        height={540}
        sizes="(max-width: 1100px) 100vw, 960px"
        style={{ width: "min(960px, 100%)", height: "auto", marginBottom: 28 }}
      />
      <p className="lede">{collection.summary}</p>
      <ul className="model-list">
        {models.map((model) => (
          <li key={model.slug}>{model.name}</li>
        ))}
      </ul>
    </main>
  );
}
