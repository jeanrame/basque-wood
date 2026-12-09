import type { Metadata } from "next";
import { cookies } from "next/headers";
import { catalogAccessConfigured } from "@/lib/catalog-access";
import { CatalogLoginForm } from "@/app/catalogo/login-form";
import { finishesCatalogUrl, technicalCatalogUrl } from "@/lib/catalogs";

export const metadata: Metadata = {
  title: "Área de distribuidores",
  robots: { index: false, follow: false },
};

export default async function CatalogPage() {
  const jar = await cookies();
  const granted = jar.get("bw_distributor")?.value === "granted";
  const accessConfigured = catalogAccessConfigured();

  return (
    <main className="interior">
      <p className="eyebrow">Basque Wood / Distribuidores</p>
      <h1 className="display">Área de distribuidores</h1>
      <p className="lede wide">
        {granted
          ? "Tu acceso está activo. El catálogo técnico y el de acabados están en las herramientas de Hauka."
          : "Entra con el correo y la contraseña de distribuidor. Si coinciden, se abre el catálogo técnico."}
      </p>
      {granted ? (
        <div className="sibling-row">
          <a className="button button-fill" href={technicalCatalogUrl}>
            Abrir catálogo técnico →
          </a>
          <a className="button button-line" href={finishesCatalogUrl}>
            Abrir catálogo de acabados →
          </a>
        </div>
      ) : (
        <>
          {accessConfigured ? null : (
            <p className="form-note">
              Falta conectar el proyecto de Supabase donde ya están los distribuidores.
            </p>
          )}
          <CatalogLoginForm />
        </>
      )}
    </main>
  );
}
