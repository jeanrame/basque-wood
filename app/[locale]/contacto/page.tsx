import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "./contact-form";
import { getAtelier } from "@/lib/content";
import { copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/locale";
import { pageMeta } from "@/lib/site";

export async function generateMetadata() {
  const locale = await getLocale();
  const text = copy(locale);
  return pageMeta(text.contact.title, text.contact.description, "/contacto", undefined, locale);
}

export default async function ContactPage() {
  const [atelier, locale] = await Promise.all([getAtelier(), getLocale()]);
  const text = copy(locale);

  return (
    <main>
      <section className="interior tight contact-intro">
        <p className="eyebrow">{text.contact.eyebrow}</p>
        <h1>
          {text.contact.line1}
          <br />
          {text.contact.line2}
          <br />
          {text.contact.line3}
        </h1>
        <p className="lede wide">{text.contact.lede}</p>
      </section>
      <section className="contact-sheet">
        <div>
          <p className="eyebrow">{text.contact.projects}</p>
          <h2>{text.contact.talk}</h2>
          <p className="sheet-intro">{text.contact.intro}</p>
          <ContactForm />
        </div>
        <aside className="atelier-card atelier-card-solid">
          <p className="eyebrow">{text.contact.atelier}</p>
          <h2>{text.contact.heading}</h2>
          <p className="company">{atelier.company}</p>
          <p className="address">
            {atelier.addressLine1}
            <br />
            {atelier.addressLine2}
          </p>
          <div className="footer-block footer-region">
            <p className="footer-label">{text.footer.europe}</p>
            <div className="contact-lines">
              <a href={atelier.phoneHref}>{atelier.phone}</a>
              <a href={`mailto:${atelier.emailEurope}`}>{atelier.emailEurope}</a>
            </div>
          </div>
          <div className="footer-block footer-region">
            <p className="footer-label">{text.footer.americas}</p>
            <div className="contact-lines">
              <a href={`mailto:${atelier.emailLatam}`}>{atelier.emailLatam}</a>
            </div>
          </div>
          <p className="sheet-note">
            {text.contact.note}
          </p>
        </aside>
      </section>
      <section className="distributor-band">
        <p className="eyebrow">{text.contact.distributorKicker}</p>
        <h2>{text.contact.distributorTitle}</h2>
        <p>{text.contact.distributor}</p>
        <Link className="button button-dark" href="/catalogo">
          {text.contact.enter}
        </Link>
      </section>
    </main>
  );
}
