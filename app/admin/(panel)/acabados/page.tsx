import type { Metadata } from "next";
import { finishFamilies } from "@/lib/catalog";

export const metadata: Metadata = { title: "Acabados" };

export default function FinishesPage() {
  return (
    <>
      <h1>Acabados</h1>
      <p className="cms-kicker">
        El catálogo completo vive en Hauka. Esta lista es el resumen que se usó en el prototipo.
      </p>
      <div className="cms-leads">
        {finishFamilies.map((family) => (
          <article key={family.name}>
            <header>
              <strong>{family.name}</strong>
            </header>
            <ul className="cms-list">
              {family.items.map((item) => (
                <li key={item.name}>
                  <span>
                    <strong>{item.name}</strong>
                    <span>
                      {item.code} · {item.references} referencias
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </>
  );
}
