import Image from "next/image";
import Link from "next/link";
import { withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/locale";
import { pageMeta } from "@/lib/site";

export async function generateMetadata() {
  const locale = await getLocale();
  const text = copy(locale);
  return pageMeta(text.philosophy.title, text.philosophy.description, "/filosofia", "/images/philosophy-wood.jpg", locale);
}

export default async function PhilosophyPage() {
  const locale = await getLocale();
  const text = copy(locale);
  const principles = [
    { number: "01", title: text.philosophy.p1title, text: text.philosophy.p1 },
    { number: "02", title: text.philosophy.p2title, text: text.philosophy.p2 },
    { number: "03", title: text.philosophy.p3title, text: text.philosophy.p3 },
  ];
  const materials = [
    { number: "01", name: text.philosophy.m1, text: text.philosophy.m1text, image: "/images/material-wood.jpg" },
    { number: "02", name: text.philosophy.m2, text: text.philosophy.m2text, image: "/images/material-lacquer.jpg" },
    { number: "03", name: text.philosophy.m3, text: text.philosophy.m3text, image: "/images/material-reclaimed.jpg" },
    { number: "04", name: text.philosophy.m4, text: text.philosophy.m4text, image: "/images/material-brass.jpg" },
    { number: "05", name: text.philosophy.m5, text: text.philosophy.m5text, image: "/images/material-aluminium.jpg" },
  ];

  return (
    <main>
      <section className="split">
        <div>
          <p className="eyebrow">{text.philosophy.eyebrow}</p>
          <h1 className="display">
            {text.philosophy.line1}
            <br />
            {text.philosophy.line2}
          </h1>
          <p className="lede wide">{text.philosophy.lede}</p>
          <p className="body-copy">{text.philosophy.body}</p>
        </div>
        <Image
          src="/images/philosophy-wood.jpg"
          alt={text.philosophy.woodAlt}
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
        <p className="section-label">{text.philosophy.matter}</p>
        <h2 className="display mid">{text.philosophy.textures}</h2>
        <p className="lede wide">{text.philosophy.materialsLede}</p>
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
        <p className="caption">{text.philosophy.caption}</p>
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
