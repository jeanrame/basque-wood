import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { Reveal } from "@/components/reveal";
import { getAtelier, listCollections, listModels } from "@/lib/content";
import { homeLine } from "@/lib/content/public-copy";
import { photoAlt, siteUrl } from "@/lib/site";

const pillars = [
  {
    number: "01",
    title: "Basque",
    text: "Origen e identidad. La cultura gastronómica del País Vasco y Navarra inspira nuestra forma de diseñar cocinas vividas y funcionales.",
    image: "/images/pillar-basque.jpg",
    alt: "Paisaje y luz del norte, origen de las cocinas Basque Wood.",
    className: "pillar pillar-basque",
  },
  {
    number: "02",
    title: "Wood",
    text: "Trabajamos con roble, nogal y maderas recuperadas que aportan calidez, resistencia y carácter único.",
    image: "/images/pillar-wood.jpg",
    alt: "Detalle de veta de madera natural usada en las cocinas.",
    className: "pillar",
  },
  {
    number: "03",
    title: "Design",
    text: "Proporciones exactas, herrajes ocultos y acabados de precisión técnica para el día a día.",
    image: "/images/pillar-design.jpg",
    alt: "Composición de una cocina contemporánea con proporción y detalle.",
    className: "pillar pillar-design",
  },
  {
    number: "04",
    title: "Tailor-made",
    text: "Fabricación 100 % a medida. Cada proyecto de cocina se adapta a tu arquitectura, tus hábitos y tu forma de habitar el hogar.",
    image: "/images/pillar-tailor.jpg",
    alt: "Cocina hecha a medida, adaptada a la arquitectura de la casa.",
    className: "pillar pillar-tailor",
  },
];

export default async function HomePage() {
  const [collections, atelier] = await Promise.all([listCollections(), getAtelier()]);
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
              description: atelier.tagline,
              inLanguage: "es",
            },
            {
              "@type": "LocalBusiness",
              name: "BASQUE WOOD",
              url: siteUrl(),
              image: `${siteUrl()}/images/hero.jpg`,
              telephone: atelier.phone,
              email: atelier.emailEurope,
              description: atelier.tagline,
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
      <section className="hero" aria-label="Desde el corazón del País Vasco">
        <div className="hero-media">
          <Image
            src="/images/hero.jpg"
            alt="Cocina de madera a medida con isla, mesa de comedor y carpintería de roble."
            fill
            priority
            sizes="100vw"
          />
        </div>
        <Reveal className="hero-copy">
          <p className="eyebrow">Basque Wood / Cocinas de madera a medida</p>
          <h1>Desde el corazón del País Vasco</h1>
          <p className="lede">
            Diseñamos y fabricamos cocinas contemporáneas. Combinamos carpintería artesanal y
            diseño funcional para crear espacios pensados para durar y compartir.
          </p>
          <div className="actions">
            <Link className="button button-fill" href="/colecciones">
              Descubrir nuestras colecciones →
            </Link>
            <Link className="button button-line" href="/filosofia">
              Conocer nuestro taller →
            </Link>
          </div>
        </Reveal>
      </section>

      <section className="section" aria-labelledby="colecciones-titulo">
        <p id="colecciones-titulo" className="section-label">
          Tres familias. Una misma esencia.
        </p>
        <div className="collection-grid">
          {cards.map(({ collection, models }, index) => (
            <Reveal key={collection.slug} delay={index * 90}>
              <article className="collection-card">
                <Image
                  src={collection.imageUrl}
                  alt={photoAlt(collection.imageAlt, `Cocina de la colección ${collection.name}`)}
                  width={429}
                  height={300}
                  sizes="(max-width: 1100px) 100vw, 33vw"
                />
                <h2>{collection.name}</h2>
                {models.length ? <p className="collection-models">{models.map((model) => model.name).join(" · ")}</p> : null}
                <p>{homeLine(collection.slug, collection.summary)}</p>
                <Link className="button button-card" href={`/colecciones/${collection.slug}`}>
                  Explorar {collection.name} →
                </Link>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="pillars" aria-labelledby="pilares-titulo">
        <p className="section-label">Los 4 pilares. Una forma de entender la cocina</p>
        <h2 id="pilares-titulo">
          <em>Raíces</em> que se convierten en <em>diseño</em>.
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
