import type { Metadata, Viewport } from "next";
import { Archivo, Cormorant_Garamond, PT_Serif } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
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

export const metadata: Metadata = {
  title: {
    default: "BASQUE WOOD",
    template: "%s · BASQUE WOOD",
  },
  description:
    "Cocinas de madera a medida desde el corazón del País Vasco y Navarra.",
  applicationName: "BASQUE WOOD",
};

export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  themeColor: "#202e22",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${archivo.variable} ${display.variable} ${serif.variable}`}>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
