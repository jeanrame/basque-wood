import type { Metadata } from "next";
import { withLocale, type Locale } from "@/lib/i18n";

export function siteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (value) return value.replace(/\/$/, "");
  return "https://basque-wood.vercel.app";
}

export function photoAlt(value: string | undefined, fallback: string) {
  const text = value?.trim();
  return text || fallback;
}

export function pageMeta(title: string, description: string, path: string, image?: string, locale: Locale = "es"): Metadata {
  const canonical = withLocale(locale, path);
  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        es: withLocale("es", path),
        eu: withLocale("eu", path),
        "x-default": path,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      locale: locale === "eu" ? "eu_ES" : "es_ES",
      alternateLocale: locale === "eu" ? ["es_ES"] : ["eu_ES"],
      type: "website",
      images: image ? [{ url: image, alt: title }] : undefined,
    },
  };
}
