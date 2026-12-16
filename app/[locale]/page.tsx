import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { getAtelier, listCollections, listModels, philosophyEnabled } from "@/lib/content";
import { homeLine } from "@/lib/content/public-copy";
import { localize, withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/locale";
import { photoAlt, siteUrl } from "@/lib/site";

export default async function HomePage() {
  const [collections, atelier, locale, philosophy] = await Promise.all([
    listCollections(),
    getAtelier(),
    getLocale(),
    philosophyEnabled().catch(() => true),
  ]);
  const text = copy(locale);
  const pillars = [
    { number: "01", title: "Basque", text: text.home.pillar1, image: "/images/pillar-basque.jpg", alt: text.home.pillar1, className: "pillar pillar-basque" },
    { number: "02", title: "Wood", text: text.home.pillar2, image: "/images/pillar-wood.jpg", alt: text.home.pillar2, className: "pillar" },
    { number: "03", title: "Design", text: text.home.pillar3, image: "/images/pillar-design.jpg", alt: text.home.pillar3, className: "pillar pillar-design" },
    { number: "04", title: "Tailor-made", text: text.home.pillar4, image: "/images/pillar-tailor.jpg", alt: text.home.pillar4, className: "pillar pillar-tailor" },
  ];
  const cards = await Promise.all(
    collections.map(async (collection) => ({
      collection,
      models: await listModels(collection.slug),
    })),
  );

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: "BASQUE WOOD",
              url: siteUrl(),
              description: localize(locale, atelier.tagline, atelier.taglineEu),
              inLanguage: locale,
            },
            {
              "@type": "LocalBusiness",
              name: "BASQUE WOOD",
              url: siteUrl(),
              image: `${siteUrl()}/images/hero.jpg`,
              telephone: atelier.phone,
              email: atelier.emailEurope,
              description: localize(locale, atelier.tagline, atelier.taglineEu),
              address: {
                "@type": "PostalAddress",
                streetAddress: atelier.addressLine1,
                addressLocality: "Ansoáin",
                postalCode: "31013",
                addressRegion: "Navarra",
                addressCountry: "ES",
              },
              areaServed: "ES",
            },
          ],
        }}
      />
      <section className="hero" aria-label={text.home.heroLabel}>
        <div className="hero-media">
          <Image src="/images/hero.jpg" alt={text.home.heroAlt} fill priority sizes="100vw" />
        </div>
        <Reveal className="hero-copy">
          <p className="eyebrow">{text.home.eyebrow}</p>
          <h1>{text.home.title}</h1>
          <p className="lede">{text.home.lede}</p>
          <div className="actions">
            <Link className="button button-fill" href={withLocale(locale, "/colecciones")}>
              {text.home.collections}
            </Link>
            {philosophy ? (
              <Link className="button button-line" href={withLocale(locale, "/filosofia")}>
                {text.home.workshop}
              </Link>
            ) : null}
          </div>
        </Reveal>
      </section>

      <section className="section" aria-labelledby="colecciones-titulo">
        <p id="colecciones-titulo" className="section-label">
          {text.home.families}
        </p>
        <div className="collection-grid">
          {cards.map(({ collection, models }, index) => (
            <Reveal key={collection.slug} delay={index * 90}>
              <article className="collection-card">
                <Image
                  src={collection.imageUrl}
                  alt={photoAlt(collection.imageAlt, `${text.shared.collectionKitchen} ${collection.name}`)}
                  width={429}
                  height={300}
                  sizes="(max-width: 1100px) 100vw, 33vw"
                />
                <h2>{collection.name}</h2>
                {models.length ? <p className="collection-models">{models.map((model) => model.name).join(" · ")}</p> : null}
                <p>{homeLine(collection.slug, collection.summary, locale, collection.summaryEu)}</p>
                <Link className="button button-card" href={withLocale(locale, `/colecciones/${collection.slug}`)}>
                  {text.home.explore} {collection.name} →
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="pillars" aria-labelledby="pilares-titulo">
        <p className="section-label">{text.home.pillarsLabel}</p>
        <h2 id="pilares-titulo">
          {locale === "eu" ? (
            <>
              <em>Sustraiak</em> diseinu bihurtzen dira.
            </>
          ) : (
            <>
              <em>Raíces</em> que se convierten en <em>diseño</em>.
            </>
          )}
        </h2>
        <div className="bento bento-wide">
          {pillars.slice(0, 2).map((pillar, index) => (
            <Reveal key={pillar.number} delay={index * 90}>
            <article className={pillar.className}>
              <Image src={pillar.image} alt={pillar.alt} width={800} height={240} sizes="(max-width: 1100px) 100vw, 50vw" />
              <div>
                <h3>
                  {pillar.number} {pillar.title}
                </h3>
                <p>{pillar.text}</p>
              </div>
            </article>
            </Reveal>
          ))}
        </div>
        <div className="bento bento-even">
          {pillars.slice(2).map((pillar, index) => (
            <Reveal key={pillar.number} delay={index * 90}>
            <article className={pillar.className}>
              <Image src={pillar.image} alt={pillar.alt} width={800} height={240} sizes="(max-width: 1100px) 100vw, 50vw" />
              <div>
                <h3>
                  {pillar.number} {pillar.title}
                </h3>
                <p>{pillar.text}</p>
              </div>
            </article>
            </Reveal>
          ))}
        </div>
      </section>
    </main>
  );
}
