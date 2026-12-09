import type { Metadata } from "next";

export function siteUrl() {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (value) return value.replace(/\/$/, "");
  return "https://basque-wood.vercel.app";
}

export function photoAlt(value: string | undefined, fallback: string) {
  const text = value?.trim();
  return text || fallback;
}

export function pageMeta(title: string, description: string, path: string, image?: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      locale: "es_ES",
      type: "website",
      images: image ? [{ url: image, alt: title }] : undefined,
    },
  };
}
