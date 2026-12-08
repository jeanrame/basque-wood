import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCollection, listModels } from "@/lib/content";
import { finishFamilies } from "@/lib/catalog";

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
  const pendingCopy = model.summary.startsWith("Modelo de la colección");
  const shots = [
    { label: "01  /  Vista de cocina", src: model.imageUrl, wide: true },
    { label: "02  /  La veta, protagonista", src: "/images/material-wood.jpg", wide: false },
    { label: "03  /  El valor del encuentro", src: "/images/philosophy-wood.jpg", wide: false },
  ];

  return (
    <main>
      <section className="split model-hero">
        <div>
          <Link className="button button-line back" href={`/colecciones/${collection.slug}`}>
            Volver a {collection.name} →
          </Link>
          <p className="eyebrow">
            {collection.name} / {model.name}
          </p>
          <h1 className="display">{model.name}</h1>
          {model.headline ? <p className="lede wide">{model.headline}</p> : null}
          {pendingCopy ? null : <p className="body-copy">{model.summary}</p>}
          <Link className="button button-line" href="/contacto">
            Consultar sobre {model.name} →
          </Link>
        </div>
        <Image src={model.imageUrl} alt="" width={662} height={720} className="portrait" priority />
      </section>

      <section className="story">
        <h2>
          La memoria
          <br />
          de la materia.
        </h2>
        <p className="eyebrow">
          {collection.name} / {model.name}
        </p>
      </section>

      <section className="section detail-gallery">
        <p className="section-label">
          {model.name} / Cocina y detalles
        </p>
        <figure className="detail-wide">
          <Image src={shots[0].src} alt="" width={1336} height={500} />
          <figcaption>{shots[0].label}</figcaption>
        </figure>
        <div className="detail-pair">
          {shots.slice(1).map((shot) => (
            <figure key={shot.label}>
              <Image src={shot.src} alt="" width={652} height={400} />
              <figcaption>{shot.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      {model.slug === "arima" ? (
        <section className="section finishes">
          {finishFamilies.map((family) => (
            <div key={family.name}>
              <p className="section-label">{family.name}</p>
              <ul>
                {family.items.map((item) => (
                  <li key={item.name}>
                    <span>{item.name}</span>
                    <span className="finish-code">{item.code}</span>
                    <span>
                      {item.references} {item.references === 1 ? "referencia" : "referencias"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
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

      <section className="consult">
        <h2>Hagamos de {model.name} tu próximo proyecto.</h2>
        <Link className="button button-fill" href="/contacto">
          Consultar sobre {model.name} →
        </Link>
      </section>
    </main>
  );
}
