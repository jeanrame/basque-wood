import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { getCollection, listFinishes, listModels } from "@/lib/content";
import { familyLine } from "@/lib/content/public-copy";
import { presentFinishes } from "@/lib/finishes";
import { FinishBoard } from "@/components/finish-board";
import { withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/locale";
import { pageMeta, photoAlt } from "@/lib/site";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [collection, locale] = await Promise.all([getCollection(slug), getLocale()]);
  if (!collection) return { title: "Colección" };
  const text = copy(locale);
  const story = familyLine(collection.slug, collection.summary, locale, collection.summaryEu);
  const title = (locale === "eu" ? collection.seoTitleEu : collection.seoTitle)?.trim() || `${text.families.collection} ${collection.name}`;
  const description =
    (locale === "eu" ? collection.seoDescriptionEu : collection.seoDescription)?.trim() ||
    `${story} ${collection.name}, Basque Wood.`;
  return pageMeta(title, description, `/colecciones/${collection.slug}`, collection.imageUrl, locale);
}

export default async function CollectionPage({ params }: PageProps) {
  const { slug } = await params;
  const [collection, locale] = await Promise.all([getCollection(slug), getLocale()]);
  if (!collection) notFound();
  const text = copy(locale);
  const models = await listModels(collection.slug);
  const extras = collection.finishesEnabled === false ? [] : await listFinishes(collection.slug);
  const finishBoards = (
    await Promise.all(
      models.map(async (model) => ({
        model,
        options: await presentFinishes(
          collection.finishesEnabled,
          model.name,
          extras.filter((item) => item.modelSlug === model.slug),
        ),
      })),
    )
  ).filter((board) => board.options.length > 0);

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: text.nav.home, item: withLocale(locale, "/") },
            { "@type": "ListItem", position: 2, name: text.nav.families, item: withLocale(locale, "/colecciones") },
            { "@type": "ListItem", position: 3, name: collection.name, item: withLocale(locale, `/colecciones/${collection.slug}`) },
          ],
        }}
      />
      <section className="split">
        <div>
          <Link className="button button-line back" href={withLocale(locale, "/colecciones")}>
            {text.families.back}
          </Link>
          <p className="eyebrow">
            {text.families.collection} / {models.length} {text.families.modelsLabel}
          </p>
          <h1 className="display">{collection.name}</h1>
          <p className="lede wide">{familyLine(collection.slug, collection.summary, locale, collection.summaryEu)}</p>
          <p className="model-names">{models.map((model) => model.name).join(" · ")}</p>
        </div>
        <Image
          src={collection.imageUrl}
          alt={photoAlt(collection.imageAlt, `${text.shared.collectionKitchen} ${collection.name}`)}
          width={672}
          height={470}
          className="portrait"
          priority
        />
      </section>

      <section className="section">
        <p className="section-label">{text.families.exploreModels}</p>
        <div className="model-grid">
          {models.map((model) => (
            <article key={model.slug} className="model-card">
              <Image
                src={model.imageUrl}
                alt={photoAlt(model.imageAlt, `${text.shared.modelKitchen} ${model.name}`)}
                width={652}
                height={400}
              />
              <h2>{model.name}</h2>
              {model.summary.startsWith("Modelo de la colección") && !(locale === "eu" && model.summaryEu?.trim()) ? null : (
                <p>{locale === "eu" && model.summaryEu?.trim() ? model.summaryEu : model.summary}</p>
              )}
              <Link className="button button-card" href={withLocale(locale, `/colecciones/${collection.slug}/${model.slug}`)}>
                {text.families.seeSheet} {model.name} →
              </Link>
            </article>
          ))}
        </div>
      </section>
      {finishBoards.length ? (
        <section className="section finish-section">
          <p className="section-label">
            {text.families.finishesOf} {collection.name}
          </p>
          <h2 className="display mid">{text.families.levels}</h2>
          {finishBoards.map(({ model, options }) => (
            <div key={model.slug} className="finish-model">
              <h3>{model.name}</h3>
              <FinishBoard options={options} />
            </div>
          ))}
        </section>
      ) : null}
    </main>
  );
}
