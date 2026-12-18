import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { listCollections, listModels } from "@/lib/content";
import { familyLine } from "@/lib/content/public-copy";
import { withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/locale";
import { pageMeta, photoAlt } from "@/lib/site";

export async function generateMetadata() {
  const locale = await getLocale();
  const text = copy(locale);
  return pageMeta(text.families.title, text.families.description, "/colecciones", undefined, locale);
}

export default async function CollectionsPage() {
  const [collections, models, locale] = await Promise.all([listCollections(), listModels(), getLocale()]);
  const text = copy(locale);

  return (
    <main>
      <section className="interior tight families-intro">
        <p className="eyebrow">{text.families.eyebrow}</p>
        <h1 className="display">
          {text.families.line1}
          <br />
          {text.families.line2}
        </h1>
        <p className="lede wide">{text.families.lede}</p>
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
                alt={photoAlt(collection.imageAlt, `${text.shared.collectionKitchen} ${collection.name}`)}
                width={650}
                height={420}
              />
              <div>
                <p className="eyebrow">
                  {String(index + 1).padStart(2, "0")} / {text.families.collection}
                </p>
                <h2>{collection.name}</h2>
                <p>{familyLine(collection.slug, collection.summary, locale, collection.summaryEu)}</p>
                <p className="model-names">{names.join(" · ")}</p>
                <Link className="button button-line" href={withLocale(locale, `/colecciones/${collection.slug}`)}>
                  {text.families.discover} {collection.name} →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
