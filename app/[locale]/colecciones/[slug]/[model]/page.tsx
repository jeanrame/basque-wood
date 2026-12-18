import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { getCollection, listFinishes, listModels } from "@/lib/content";
import { listModelImages } from "@/lib/content/model-images";
import { presentFinishes } from "@/lib/finishes";
import { FinishBoard } from "@/components/finish-board";
import { localize, withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/locale";
import { pageMeta, photoAlt } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string; model: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, model: modelSlug } = await params;
  const [models, collection, locale] = await Promise.all([listModels(slug), getCollection(slug), getLocale()]);
  const model = models.find((item) => item.slug === modelSlug);
  if (!model) return { title: "Modelo" };
  const text = copy(locale);
  const headline = localize(locale, model.headline, model.headlineEu);
  const summary = localize(locale, model.summary, model.summaryEu);
  const description = (locale === "eu" ? model.seoDescriptionEu : model.seoDescription)?.trim() || headline || summary;
  const title = (locale === "eu" ? model.seoTitleEu : model.seoTitle)?.trim() || `${model.name}`;
  return pageMeta(
    title,
    description || `${model.name}, ${text.shared.modelKitchen}, Basque Wood.`,
    `/colecciones/${slug}/${model.slug}`,
    model.imageUrl,
    locale,
  );
}

export default async function ModelPage({ params }: PageProps) {
  const { slug, model: modelSlug } = await params;
  const [collection, models, locale] = await Promise.all([getCollection(slug), listModels(slug), getLocale()]);
  const model = models.find((item) => item.slug === modelSlug);
  if (!collection || !model) notFound();
  const text = copy(locale);
  const headline = localize(locale, model.headline, model.headlineEu);
  const summary = localize(locale, model.summary, model.summaryEu);
  const seoDescription = (locale === "eu" ? model.seoDescriptionEu : model.seoDescription)?.trim() || "";
  const siblings = models.filter((item) => item.slug !== model.slug);
  const pendingCopy = model.summary.startsWith("Modelo de la colección") && !summary;
  const storyDetail = !pendingCopy && summary && summary !== headline ? summary : "";
  const storyExtra = seoDescription && seoDescription !== headline && seoDescription !== storyDetail ? seoDescription : "";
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
            label: `01  /  ${text.model.shot1}`,
            src: model.imageUrl,
            alt: photoAlt(model.imageAlt, `${text.model.shot1} ${model.name}`),
          },
          ...gallery.map((image, index) => ({
            label: `${String(index + 2).padStart(2, "0")}  /  ${image.imageAlt?.trim() || text.model.kitchen}`,
            src: image.imageUrl,
            alt: photoAlt(image.imageAlt, `${text.model.detailAlt} ${model.name}`),
          })),
        ]
      : [
          {
            label: `01  /  ${text.model.shot1}`,
            src: model.imageUrl,
            alt: photoAlt(model.imageAlt, `${text.model.shot1} ${model.name}`),
          },
          {
            label: `02  /  ${text.model.shot2}`,
            src: "/images/material-wood.jpg",
            alt: `${text.model.grainAlt} ${model.name}.`,
          },
          {
            label: `03  /  ${text.model.shot3}`,
            src: "/images/philosophy-wood.jpg",
            alt: `${text.model.detailAlt} ${model.name}.`,
          },
        ];

  return (
    <main>
      <section className="split model-hero">
        <div>
          <Link className="button button-line back" href={withLocale(locale, `/colecciones/${collection.slug}`)}>
            {text.model.back} {collection.name} →
          </Link>
          <p className="eyebrow">
            {collection.name} / {model.name}
          </p>
          <h1 className="display">{model.name}</h1>
          {headline ? <p className="lede wide">{headline}</p> : null}
          {pendingCopy ? null : <p className="body-copy">{summary}</p>}
          <Link className="button button-line" href={withLocale(locale, "/contacto")}>
            {text.model.consult} {model.name} →
          </Link>
        </div>
        <Image
          src={model.imageUrl}
          alt={photoAlt(model.imageAlt, `${text.shared.modelKitchen} ${model.name}`)}
          width={662}
          height={720}
          className="portrait"
          priority
        />
      </section>

      <section className="story">
        <h2>
          {text.model.memory1}
          <br />
          {text.model.memory2}
        </h2>
        <div className="story-copy">
          {storyDetail ? <p className="eyebrow">{storyDetail}</p> : null}
          {headline ? <p className="story-lead">{headline}</p> : null}
          {storyExtra ? <p>{storyExtra}</p> : null}
        </div>
      </section>

      <section className="section detail-gallery">
        <p className="section-label">
          {model.name} / {text.model.kitchen}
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
            { "@type": "ListItem", position: 1, name: text.nav.home, item: withLocale(locale, "/") },
            { "@type": "ListItem", position: 2, name: text.nav.families, item: withLocale(locale, "/colecciones") },
            {
              "@type": "ListItem",
              position: 3,
              name: collection.name,
              item: withLocale(locale, `/colecciones/${collection.slug}`),
            },
            {
              "@type": "ListItem",
              position: 4,
              name: model.name,
              item: withLocale(locale, `/colecciones/${collection.slug}/${model.slug}`),
            },
          ],
        }}
      />
      {finishes.length ? (
        <section className="section finish-section">
          <p className="section-label">
            {text.finishes.of} {model.name}
          </p>
          <h2 className="display mid">{text.model.choose}</h2>
          <p className="lede wide">{text.model.finishesLede}</p>
          <FinishBoard options={finishes} />
        </section>
      ) : null}

      <section className="section explore-band">
        <h2 className="follow">
          {text.model.keep} {collection.name}.
        </h2>
        <div className="sibling-row">
          {siblings.map((sibling) => (
            <Link key={sibling.slug} href={withLocale(locale, `/colecciones/${collection.slug}/${sibling.slug}`)}>
              {sibling.name} →
            </Link>
          ))}
        </div>
      </section>

      <section className="consult">
        <h2>
          {text.model.next} {model.name} {text.model.nextEnd}
        </h2>
        <Link className="button button-fill" href={withLocale(locale, "/contacto")}>
          {text.model.consult} {model.name} →
        </Link>
      </section>
    </main>
  );
}
