import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPhilosophy, philosophyEnabled } from "@/lib/content";
import { localize, withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/locale";
import { pageMeta } from "@/lib/site";

export async function generateMetadata() {
  const [locale, page] = await Promise.all([getLocale(), getPhilosophy()]);
  const text = copy(locale);
  return pageMeta(
    localize(locale, page.seoTitle, page.seoTitleEu) || text.philosophy.title,
    localize(locale, page.seoDescription, page.seoDescriptionEu) || text.philosophy.description,
    "/filosofia",
    page.heroImageUrl,
    locale,
  );
}

export default async function PhilosophyPage() {
  const [locale, enabled, page] = await Promise.all([getLocale(), philosophyEnabled(), getPhilosophy()]);
  if (!enabled) notFound();
  const text = copy(locale);
  const say = (spanish: string, basque: string) => localize(locale, spanish, basque);
  const principles = page.principles.map((item, index) => ({
    number: `0${index + 1}`,
    title: say(item.title, item.titleEu),
    text: say(item.text, item.textEu),
  }));
  const materials = page.materials.map((item, index) => ({
    number: `0${index + 1}`,
    name: say(item.name, item.nameEu),
    text: say(item.text, item.textEu),
    image: item.imageUrl,
  }));

  return (
    <main>
      <section className="split">
        <div>
          <p className="eyebrow">{text.philosophy.eyebrow}</p>
          <h1 className="display">
            {say(page.line1, page.line1Eu)}
            <br />
            {say(page.line2, page.line2Eu)}
          </h1>
          <p className="lede wide">{say(page.lede, page.ledeEu)}</p>
          <p className="body-copy">{say(page.body, page.bodyEu)}</p>
        </div>
        <Image
          src={page.heroImageUrl}
          alt={say(page.heroImageAlt, page.heroImageAltEu)}
          width={495}
          height={600}
          className="portrait"
          priority
        />
      </section>

      <section className="principles">
        {principles.map((item) => (
          <article key={item.number}>
            <p className="eyebrow">{item.number}</p>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </section>
      <div className="mark-band">
        <Image src="/images/sheep-mark.png" alt={text.philosophy.sheepAlt} width={800} height={339} />
      </div>

      <section className="section">
        <p className="section-label">{say(page.matter, page.matterEu)}</p>
        <h2 className="display mid">{say(page.textures, page.texturesEu)}</h2>
        <p className="lede wide">{say(page.materialsLede, page.materialsLedeEu)}</p>
        <div className="materials">
          {materials.map((material) => (
            <article key={material.number} className="material">
              <Image src={material.image} alt="" width={518} height={208} />
              <div>
                <p className="eyebrow">
                  {material.number} / {text.philosophy.material}
                </p>
                <h3>{material.name}</h3>
                <p>{material.text}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="caption">{say(page.caption, page.captionEu)}</p>
      </section>

      <section className="closing">
        <h2>{text.shared.closing}</h2>
        <Link className="button button-dark" href={withLocale(locale, "/contacto")}>
          {text.shared.talkProject}
        </Link>
        <Image src="/images/sheep-mark.png" alt="" width={800} height={339} className="closing-mark" aria-hidden="true" />
      </section>
    </main>
  );
}
