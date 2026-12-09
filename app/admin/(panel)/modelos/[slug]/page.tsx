import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { EditorForm } from "@/components/admin/editor-form";
import { ImageFields } from "@/components/admin/image-fields";
import { ModelGallery } from "@/components/admin/model-gallery";
import { saveModelAction } from "@/app/admin/content-actions";
import { editorCollections, editorModelImages, editorModels } from "@/lib/cms/content";

type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string }> };

export const metadata: Metadata = { title: "Modelo" };

export default async function EditModelPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { error } = await searchParams;
  const isNew = slug === "nueva";
  const [models, collections] = await Promise.all([editorModels(), editorCollections()]);
  const current = isNew ? null : models.find((item) => item.slug === slug);
  if (!isNew && !current) notFound();
  let galleryNote = "";
  let gallery: Awaited<ReturnType<typeof editorModelImages>> = [];
  if (current) {
    try {
      gallery = await editorModelImages(current.slug);
    } catch (loadError) {
      galleryNote = loadError instanceof Error ? loadError.message : "No se pudo cargar la galería.";
    }
  }

  return (
    <>
      <Link className="cms-back" href="/admin/modelos">
        Volver a modelos
      </Link>
      <h1>{current ? current.name : "Nuevo modelo"}</h1>
      {error ? <p className="form-note">{error}</p> : null}
      <EditorForm action={saveModelAction}>
        {current ? <input type="hidden" name="slug" value={current.slug} /> : null}
        <label className="field">
          <span>Nombre</span>
          <input name="name" defaultValue={current?.name ?? ""} required />
        </label>
        <label className="field">
          <span>Colección</span>
          <select name="collectionSlug" defaultValue={current?.collectionSlug ?? collections[0]?.slug ?? ""} required>
            {collections.map((collection) => (
              <option key={collection.slug} value={collection.slug}>
                {collection.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Titular</span>
          <textarea name="headline" defaultValue={current?.headline ?? ""} />
        </label>
        <label className="field">
          <span>Resumen</span>
          <textarea name="summary" defaultValue={current?.summary ?? ""} />
        </label>
        <ImageFields url={current?.imageUrl} alt={current?.imageAlt} />
        {galleryNote ? <p className="form-note">{galleryNote}</p> : <ModelGallery images={gallery} />}
        <label className="field">
          <span>Orden</span>
          <input name="sortOrder" type="number" defaultValue={current?.sortOrder ?? 0} />
        </label>
        <label className="field cms-check">
          <input type="checkbox" name="published" defaultChecked={current?.published !== false} />
          <span>Visible en la web</span>
        </label>
      </EditorForm>
      {current ? <DeleteButton kind="model" slug={current.slug} /> : null}
    </>
  );
}
