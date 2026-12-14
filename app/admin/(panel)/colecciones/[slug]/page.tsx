import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BasqueNote } from "@/components/admin/basque-note";
import { DeleteButton } from "@/components/admin/delete-button";
import { EditorForm } from "@/components/admin/editor-form";
import { FinishControls } from "@/components/admin/finish-controls";
import { ImageFields } from "@/components/admin/image-fields";
import { SeoFields } from "@/components/admin/seo-fields";
import { saveCollectionAction, saveFinishAction } from "@/app/admin/content-actions";
import { editorCollections, editorFinishes, editorModels } from "@/lib/cms/content";
import { finishTypes } from "@/lib/finishes";

type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string }> };

export const metadata: Metadata = { title: "Colección" };

export default async function EditCollectionPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { error } = await searchParams;
  const isNew = slug === "nueva";
  const current = isNew ? null : (await editorCollections()).find((item) => item.slug === slug);
  if (!isNew && !current) notFound();
  const models = current ? (await editorModels()).filter((model) => model.collectionSlug === current.slug) : [];
  const finishes = current ? await editorFinishes(current.slug) : { items: [], ready: true };
  const modelNames = new Map(models.map((model) => [model.slug, model.name]));

  return (
    <>
      <Link className="cms-back" href="/admin/colecciones">
        Volver a colecciones
      </Link>
      <header className="cms-heading">
        <h1>{current ? current.name : "Nueva colección"}</h1>
        {current && current.published !== false ? (
          <a className="button" href={`/colecciones/${current.slug}`} target="_blank" rel="noopener noreferrer">
            Ver en el sitio
          </a>
        ) : null}
      </header>
      {error ? <p className="form-note">{error}</p> : null}
      <EditorForm action={saveCollectionAction}>
        <BasqueNote />
        {current ? <input type="hidden" name="slug" value={current.slug} /> : null}
        <label className="field">
          <span>Nombre</span>
          <input name="name" defaultValue={current?.name ?? ""} required />
        </label>
        <label className="field">
          <span>Resumen</span>
          <textarea name="summary" defaultValue={current?.summary ?? ""} required />
        </label>
        <label className="field">
          <span>Resumen · euskera</span>
          <textarea name="summaryEu" defaultValue={current?.summaryEu ?? ""} />
        </label>
        <ImageFields url={current?.imageUrl} alt={current?.imageAlt} />
        <input type="hidden" name="sortOrder" value={current?.sortOrder ?? 0} />
        <SeoFields
          title={current?.seoTitle}
          description={current?.seoDescription}
          titleEu={current?.seoTitleEu}
          descriptionEu={current?.seoDescriptionEu}
        />
        <label className="field cms-check">
          <input type="checkbox" name="finishesEnabled" defaultChecked={current?.finishesEnabled !== false} />
          <span>Mostrar acabados</span>
        </label>
        <p className="cms-muted">
          Si lo quitas, esta familia y sus modelos dejan de mostrar acabados. Al marcarlo vuelven los del catálogo de Hauka y los que añadas aquí.
        </p>
        <label className="field cms-check">
          <input type="checkbox" name="published" defaultChecked={current?.published !== false} />
          <span>Visible en la web</span>
        </label>
      </EditorForm>
      {current ? <DeleteButton kind="collection" slug={current.slug} /> : null}
      {current ? (
        <section className="cms-finish">
          <h2>Acabados de {current.name}</h2>
          {finishes.ready ? (
            <>
              <p className="cms-muted">
                Se suman al catálogo y salen con el mismo formato: tipo, nivel, código, muestra y medida.
              </p>
              {finishes.items.length ? (
                <ul className="cms-list">
                  {finishes.items.map((item) => (
                    <li key={item.id}>
                      <span>
                        <strong>
                          {item.code}. {item.reference}
                        </strong>
                        <span>
                          {modelNames.get(item.modelSlug) ?? item.modelSlug} · {item.tipo} · {item.name} ·{" "}
                          {item.level === "0" ? "Cotiza con tu agente" : `N${item.level}`}
                          {item.published === false ? " · Oculto" : ""}
                        </span>
                      </span>
                      <FinishControls id={item.id} collectionSlug={current.slug} published={item.published !== false} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="cms-muted">Todavía no hay acabados añadidos. El catálogo de Hauka sigue viéndose.</p>
              )}
              {models.length ? (
                <EditorForm action={saveFinishAction} submitLabel="Añadir acabado">
                  <input type="hidden" name="collectionSlug" value={current.slug} />
                  <div className="cms-finish-grid">
                    <label className="field">
                      <span>Modelo</span>
                      <select name="modelSlug" defaultValue={models[0]?.slug} required>
                        {models.map((model) => (
                          <option key={model.slug} value={model.slug}>
                            {model.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>Tipo</span>
                      <select name="tipo" defaultValue="LAMINADOS" required>
                        {finishTypes.map((tipo) => (
                          <option key={tipo} value={tipo}>
                            {tipo.charAt(0) + tipo.slice(1).toLowerCase()}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="field">
                      <span>Acabado</span>
                      <input name="finishName" placeholder="Laminado Basic" required />
                    </label>
                    <label className="field">
                      <span>Nivel</span>
                      <input name="level" inputMode="numeric" placeholder="1" required />
                    </label>
                    <label className="field">
                      <span>Código</span>
                      <input name="code" placeholder="BC101" required />
                    </label>
                    <label className="field">
                      <span>Muestra</span>
                      <input name="reference" placeholder="Cashmere" required />
                    </label>
                    <label className="field">
                      <span>Alto (mm)</span>
                      <input name="alto" inputMode="numeric" placeholder="2800" required />
                    </label>
                    <label className="field">
                      <span>Ancho (mm)</span>
                      <input name="ancho" inputMode="numeric" placeholder="2070" required />
                    </label>
                    <label className="field">
                      <span>Grosor (mm)</span>
                      <input name="grosor" inputMode="numeric" placeholder="19" required />
                    </label>
                  </div>
                  <p className="cms-muted">El nivel 0 se muestra como “Cotiza con tu agente”.</p>
                  <label className="field">
                    <span>Imagen de la muestra</span>
                    <input name="imageUrl" placeholder="https://… o /images/muestra.jpg" />
                  </label>
                  <label className="field">
                    <span>O sube un archivo</span>
                    <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
                  </label>
                  <label className="field cms-check">
                    <input type="checkbox" name="published" defaultChecked />
                    <span>Visible en la web</span>
                  </label>
                </EditorForm>
              ) : (
                <p className="cms-muted">Crea primero un modelo de esta colección para poder añadir acabados.</p>
              )}
            </>
          ) : (
            <p className="cms-muted">
              Para guardar acabados propios, ejecuta supabase/migrations/0007_finishes.sql en el SQL Editor de Supabase.
              Hasta entonces se sigue mostrando el catálogo de Hauka.
            </p>
          )}
        </section>
      ) : (
        <p className="cms-muted">Guarda la colección y después podrás añadir acabados.</p>
      )}
    </>
  );
}
