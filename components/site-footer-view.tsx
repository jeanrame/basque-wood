"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { localize, localeFromPath, withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";
import { publicNavigation } from "@/lib/navigation";

const mailSubject = "Consulta%20BASQUE%20WOOD";

const navKey = {
  "/": "home",
  "/filosofia": "philosophy",
  "/colecciones": "families",
  "/archivo": "projects",
  "/contacto": "contact",
} as const;

export function SiteFooterView({
  tagline,
  taglineEu,
  company,
  addressLine1,
  addressLine2,
  phone,
  phoneHref,
  emailEurope,
  emailLatam,
  projects = false,
  philosophy = true,
}: {
  tagline: string;
  taglineEu: string;
  company: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  phoneHref: string;
  emailEurope: string;
  emailLatam: string;
  projects?: boolean;
  philosophy?: boolean;
}) {
  const { locale } = localeFromPath(usePathname());
  const text = copy(locale);

  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Image src="/images/footer-sheep.png" alt="Símbolo de Basque Wood" width={604} height={244} className="mark" />
        <Link href={withLocale(locale, "/")} aria-label="Basque Wood">
          <Image src="/images/wordmark.svg" alt="Basque Wood" width={300} height={31} className="wordmark" />
        </Link>
        <p>{localize(locale, tagline, taglineEu)}</p>
      </div>
      <div>
        <p className="footer-label">{text.footer.explore}</p>
        <div className="footer-links">
          {publicNavigation({ projects, philosophy }).map((item) => (
            <Link key={item.href} href={withLocale(locale, item.href)}>
              {text.nav[navKey[item.href]]}
            </Link>
          ))}
        </div>
      </div>
      <div>
        <div className="footer-block">
          <p className="footer-label">ATELIER</p>
          <p className="company">{company}</p>
          <p className="address">
            {addressLine1}
            <br />
            {addressLine2}
          </p>
        </div>
        <div className="footer-block footer-region">
          <p className="footer-label">{text.footer.europe}</p>
          <div className="contact-lines">
            <a href={phoneHref}>{phone}</a>
            <a href={`mailto:${emailEurope}?subject=${mailSubject}`}>{emailEurope}</a>
          </div>
        </div>
        <div className="footer-block footer-region">
          <p className="footer-label">{text.footer.americas}</p>
          <div className="contact-lines">
            <a href={`mailto:${emailLatam}?subject=${mailSubject}`}>{emailLatam}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
