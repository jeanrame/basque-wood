"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { localeFromPath, withLocale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";
import { isCurrentPath, publicNavigation } from "@/lib/navigation";

const navKey = {
  "/": "home",
  "/filosofia": "philosophy",
  "/colecciones": "families",
  "/archivo": "projects",
  "/contacto": "contact",
} as const;

export function SiteHeader({
  catalog = false,
  projects = false,
  philosophy = true,
}: {
  catalog?: boolean;
  projects?: boolean;
  philosophy?: boolean;
}) {
  const pathname = usePathname();
  const { locale, path } = localeFromPath(pathname);
  const text = copy(locale);
  const [open, setOpen] = useState(false);
  const links = publicNavigation({ projects, philosophy });
  const items =
    catalog && path.startsWith("/catalogo")
      ? [...links, { href: "/catalogo", label: text.nav.catalog }]
      : links;

  return (
    <header className="site-header">
      <Link href={withLocale(locale, "/")} aria-label="Basque Wood" onClick={() => setOpen(false)}>
        <Image src="/images/logo.png" alt="Basque Wood" width={90} height={48} className="logo" priority />
      </Link>
      <button
        type="button"
        className="menu-button"
        aria-expanded={open}
        aria-controls="site-nav"
        onClick={() => setOpen((value) => !value)}
      >
        {text.nav.menu}
      </button>
      <nav id="site-nav" className={open ? "nav is-open" : "nav"} aria-label="Principal">
        {items.map((item) => {
          const key = navKey[item.href as keyof typeof navKey];
          const label = key ? text.nav[key] : item.label;
          const href = item.href === "/catalogo" ? item.href : withLocale(locale, item.href);
          return (
            <Link
              key={item.href}
              href={href}
              aria-current={isCurrentPath(item.href, path) ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          );
        })}
        <span className="lang-switch">
          <Link href={withLocale("es", path)} hrefLang="es" aria-current={locale === "es" ? "true" : undefined}>
            ES
          </Link>
          <Link href={withLocale("eu", path)} hrefLang="eu" aria-current={locale === "eu" ? "true" : undefined}>
            EU
          </Link>
        </span>
      </nav>
    </header>
  );
}
