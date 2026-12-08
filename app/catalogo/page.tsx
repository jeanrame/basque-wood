import type { Metadata } from "next";
import { cookies } from "next/headers";
import { CatalogLoginForm } from "@/app/catalogo/login-form";
import { finishFamilies } from "@/lib/catalog";

export const metadata: Metadata = { title: "Catálogo técnico" };

export default async function CatalogPage() {
  const jar = await cookies();
  const granted = jar.get("bw_catalog")?.value === "granted";
  const accessConfigured = Boolean(process.env.CATALOG_PASSWORD);
  const showFinishes = granted || !accessConfigured;

  return (
    <main className="interior">
      <p className="eyebrow">Basque Wood / Catálogo técnico</p>
      <h1 className="display">Catálogo técnico</h1>
      <p className="lede wide">
        Referencias de lacas y rechapados para desarrollar un proyecto. El acceso completo queda
        reservado a profesionales.
      </p>
      {granted ? (
        <p className="form-note">Sesión de catálogo activa.</p>
      ) : (
        <CatalogLoginForm />
      )}
      {showFinishes ? (
      <div className="finish-groups">
        {finishFamilies.map((family) => (
          <section key={family.name}>
            <h2>{family.name}</h2>
            <ul>
              {family.items.map((item) => (
                <li key={`${family.name}-${item.name}`}>
                  <span>{item.name}</span>
                  <span>{item.code}</span>
                  <span>
                    {item.references} {item.references === 1 ? "referencia" : "referencias"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      ) : null}
    </main>
  );
}
