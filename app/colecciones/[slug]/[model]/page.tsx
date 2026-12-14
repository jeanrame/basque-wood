import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { getCollection, listFinishes, listModels } from "@/lib/content";
import { listModelImages } from "@/lib/content/model-images";
import { presentFinishes } from "@/lib/finishes";
import { FinishBoard } from "@/components/finish-board";
import { pageMeta, photoAlt } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string; model: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, model: modelSlug } = await params;
  const models = await listModels(slug);
  const model = models.find((item) => item.slug === modelSlug);
  const collection = await getCollection(slug);
  if (!model) return { title: "Modelo" };
  const description =
    model.seoDescription?.trim() ||
    model.headline ||
    model.summary ||
    `Cocina ${model.name} de la colección ${collection?.name ?? ""}.`;
  return pageMeta(
    model.seoTitle?.trim() || `${model.name}, cocina de madera`,
    model.seoDescription?.trim() ? description : `${description} Ficha de ${model.name}, Basque Wood.`,
    `/colecciones/${slug}/${model.slug}`,
    model.imageUrl,
  );
}

export default async function ModelPage({ params }: PageProps) {
  const { slug, model: modelSlug } = await params;
  const collection = await getCollection(slug);
  const models = await listModels(slug);
  const model = models.find((item) => item.slug === modelSlug);
  if (!collection || !model) notFound();
  const siblings = models.filter((item) => item.slug !== model.slug);
  const pendingCopy = model.summary.startsWith("Modelo de la colección");
  const gallery = (await listModelImages(model.slug)).filter((image) => image.imageUrl !== model.imageUrl);
  const finishExtras =
    collection.finishesEnabled === false
      ? []
      : (await listFinishes(collection.slug)).filter((item) => item.modelSlug === model.slug);
  const finishes = await presentFinishes(collection.finishesEnabled, model.name, finishExtras);
  const shots =
    gallery.length > 0
      ? [
          {
            label: "01  /  Vista de cocina",
            src: model.imageUrl,
            alt: photoAlt(model.imageAlt, `Vista de la cocina ${model.name}`),
          },
          ...gallery.map((image, index) => ({
            label: `${String(index + 2).padStart(2, "0")}  /  ${image.imageAlt?.trim() || "Detalle"}`,
            src: image.imageUrl,
            alt: photoAlt(image.imageAlt, `Detalle de la cocina ${model.name}`),
          })),
        ]
      : [
          {
            label: "01  /  Vista de cocina",
            src: model.imageUrl,
            alt: photoAlt(model.imageAlt, `Vista de la cocina ${model.name}`),
          },
          {
            label: "02  /  La veta, protagonista",
            src: "/images/material-wood.jpg",
            alt: `Veta de madera del modelo ${model.name}.`,
          },
          {
            label: "03  /  El valor del encuentro",
            src: "/images/philosophy-wood.jpg",
            alt: `Detalle de ebanistería del modelo ${model.name}.`,
          },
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
        <Image
          src={model.imageUrl}
          alt={photoAlt(model.imageAlt, `Cocina ${model.name} de la colección ${collection.name}`)}
          width={662}
          height={720}
          className="portrait"
          priority
        />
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
          <Image src={shots[0].src} alt={shots[0].alt} width={1336} height={500} />
          <figcaption>{shots[0].label}</figcaption>
        </figure>
        <div className="detail-pair">
          {shots.slice(1).map((shot) => (
            <figure key={shot.label}>
              <Image src={shot.src} alt={shot.alt} width={652} height={400} />
              <figcaption>{shot.label}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Inicio", item: "/" },
            { "@type": "ListItem", position: 2, name: "Familias", item: "/colecciones" },
            {
              "@type": "ListItem",
              position: 3,
              name: collection.name,
              item: `/colecciones/${collection.slug}`,
            },
            {
              "@type": "ListItem",
              position: 4,
              name: model.name,
              item: `/colecciones/${collection.slug}/${model.slug}`,
            },
          ],
        }}
      />
      {finishes.length ? (
        <section className="section finish-section">
          <p className="section-label">Acabados de {model.name}</p>
          <h2 className="display mid">Elige el nivel.</h2>
          <p className="lede wide">
            Cada referencia se ofrece en el nivel correspondiente, con su medida y su muestra.
          </p>
          <FinishBoard options={finishes} />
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
