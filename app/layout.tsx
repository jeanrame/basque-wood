import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Archivo, Cormorant_Garamond, PT_Serif } from "next/font/google";
import { SiteChrome } from "@/components/site-chrome";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getAtelier } from "@/lib/content";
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
  const atelier = await getAtelier().catch(() => null);
  const title = atelier?.seoTitle?.trim() || "Cocinas de madera a medida en Navarra";
  const text = atelier?.seoDescription?.trim() || description;
  const image = atelier?.shareImage?.trim() || "/images/hero.jpg";
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: title,
      template: "%s · BASQUE WOOD",
    },
    description: text,
    applicationName: "BASQUE WOOD",
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      locale: "es_ES",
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
  const jar = await cookies();
  const catalog = jar.get("bw_distributor")?.value === "granted";

  return (
    <html lang="es" className={`${archivo.variable} ${display.variable} ${serif.variable}`}>
      <body>
        <SiteChrome header={<SiteHeader catalog={catalog} />} footer={<SiteFooter />}>
          {children}
        </SiteChrome>
      </body>
    </html>
  );
}
