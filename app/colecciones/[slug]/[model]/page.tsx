import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCollection, listModels } from "@/lib/content";

type PageProps = { params: Promise<{ slug: string; model: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, model: modelSlug } = await params;
  const models = await listModels(slug);
  const model = models.find((item) => item.slug === modelSlug);
  return { title: model?.name ?? "Modelo" };
}

export default async function ModelPage({ params }: PageProps) {
  const { slug, model: modelSlug } = await params;
  const collection = await getCollection(slug);
  const models = await listModels(slug);
  const model = models.find((item) => item.slug === modelSlug);
  if (!collection || !model) notFound();
  const siblings = models.filter((item) => item.slug !== model.slug);

  return (
    <main>
      <section className="split">
        <div>
          <Link className="button button-line back" href={`/colecciones/${collection.slug}`}>
            Volver a {collection.name} →
          </Link>
          <p className="eyebrow">
            {collection.name} / {model.name}
          </p>
          <h1 className="display">{model.name}</h1>
          {model.headline ? <p className="lede wide">{model.headline}</p> : null}
          <p className="body-copy">{model.summary}</p>
          <Link className="button button-line" href="/contacto">
            Consultar sobre {model.name} →
          </Link>
        </div>
        <Image src={model.imageUrl} alt="" width={662} height={720} className="portrait" priority />
      </section>

      {model.slug === "zura" ? (
        <section className="story">
          <h2>
            La memoria
            <br />
            de la materia.
          </h2>
          <div>
            <p className="eyebrow">
            {collection.name} / {model.name}
          </p>
          <p>{model.headline}</p>
          </div>
        </section>
      ) : null}

      <section className="section">
        <h2 className="follow">Sigue explorando {collection.name}.</h2>
        <div className="sibling-row">
          {siblings.map((sibling) => (
            <Link key={sibling.slug} href={`/colecciones/${collection.slug}/${sibling.slug}`}>
              {sibling.name} →
            </Link>
          ))}
        </div>
      </section>

      <section className="closing compact">
        <h2>Hagamos de {model.name} tu próximo proyecto.</h2>
        <Link className="button button-fill" href="/contacto">
          Consultar sobre {model.name} →
        </Link>
      </section>
    </main>
  );
}
