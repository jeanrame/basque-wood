import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Archivo, Cormorant_Garamond, PT_Serif } from "next/font/google";
import { LocaleLang } from "@/components/locale-lang";
import { SiteChrome } from "@/components/site-chrome";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAtelier, philosophyEnabled, projectsEnabled } from "@/lib/content";
import { localize } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-archivo",
  display: "swap",
});

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-display",
  display: "swap",
});

const serif = PT_Serif({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-serif",
  display: "swap",
});

const description =
  "Cocinas de madera a medida desde Ansoáin, Navarra. Carpintería artesanal y diseño contemporáneo de Basque Wood.";

export async function generateMetadata(): Promise<Metadata> {
  const [atelier, locale] = await Promise.all([getAtelier().catch(() => null), getLocale()]);
  const title =
    localize(locale, atelier?.seoTitle, atelier?.seoTitleEu) ||
    (locale === "eu" ? "Neurriko egurrezko sukaldeak Nafarroan" : "Cocinas de madera a medida en Navarra");
  const text = localize(locale, atelier?.seoDescription, atelier?.seoDescriptionEu) || (locale === "eu"
    ? "Neurriko egurrezko sukaldeak Ansoainen, Nafarroan. Arotzeria artisaua eta diseinu garaikidea, Basque Wood."
    : description);
  const image = atelier?.shareImage?.trim() || "/images/hero.jpg";
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: title,
      template: "%s · BASQUE WOOD",
    },
    description: text,
    applicationName: "BASQUE WOOD",
    alternates: {
      canonical: locale === "eu" ? "/eu" : "/",
      languages: { es: "/", eu: "/eu", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      locale: locale === "eu" ? "eu_ES" : "es_ES",
      siteName: "BASQUE WOOD",
      title,
      description: text,
      images: [
        {
          url: image,
          alt: "Cocina de madera a medida con isla, mesa de comedor y carpintería de roble.",
        },
      ],
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
}

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#202e22",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [jar, locale, projects, philosophy] = await Promise.all([
    cookies(),
    getLocale(),
    projectsEnabled().catch(() => false),
    philosophyEnabled().catch(() => true),
  ]);
  const catalog = jar.get("bw_distributor")?.value === "granted";

  return (
    <html lang={locale} className={`${archivo.variable} ${display.variable} ${serif.variable}`}>
      <body>
        <LocaleLang />
        <SiteChrome header={<SiteHeader catalog={catalog} projects={projects} philosophy={philosophy} />} footer={<SiteFooter projects={projects} philosophy={philosophy} />}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
