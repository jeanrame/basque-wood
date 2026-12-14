import type { Metadata } from "next";
import Image from "next/image";
import { cookies } from "next/headers";
import { catalogAccessConfigured } from "@/lib/catalog-access";
import { CatalogLoginForm } from "@/app/catalogo/login-form";
import { finishesCatalogUrl, technicalCatalogUrl } from "@/lib/catalogs";

export const metadata: Metadata = {
  title: "Área distribuidor",
  robots: { index: false, follow: false },
};

export default async function CatalogPage() {
  const jar = await cookies();
  const granted = jar.get("bw_distributor")?.value === "granted";
  const accessConfigured = catalogAccessConfigured();

  return (
    <main className="distributor">
      <div className="distributor-hero">
        <Image
          src="/images/collection-esenciales.jpg"
          alt="Cocina de madera de Basque Wood."
          fill
          priority
          sizes="100vw"
        />
      </div>
      <section className="distributor-panel">
        <h1>Área distribuidor</h1>
        {granted ? (
          <>
            <p className="lede wide">Tu acceso está activo. El catálogo técnico y el de acabados están listos.</p>
            <div className="sibling-row">
              <a className="button button-fill" href={technicalCatalogUrl}>
                Abrir catálogo técnico →
              </a>
              <a className="button button-line" href={finishesCatalogUrl}>
                Abrir catálogo de acabados →
              </a>
            </div>
          </>
        ) : (
          <>
            {accessConfigured ? null : (
              <p className="form-note">Falta conectar el proyecto de Supabase donde ya están los distribuidores.</p>
            )}
            <CatalogLoginForm />
          </>
        )}
      </section>
    </main>
  );
}
