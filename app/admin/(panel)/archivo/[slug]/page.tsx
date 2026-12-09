import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { EditorForm } from "@/components/admin/editor-form";
import { ImageFields } from "@/components/admin/image-fields";
import { saveGalleryAction } from "@/app/admin/content-actions";
import { editorCollections, editorGallery } from "@/lib/cms/content";

type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string }> };

export const metadata: Metadata = { title: "Pieza de archivo" };

export default async function EditGalleryPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { error } = await searchParams;
  const isNew = slug === "nueva";
  const [gallery, collections] = await Promise.all([editorGallery(), editorCollections()]);
  const current = isNew ? null : gallery.find((item) => item.slug === slug);
  if (!isNew && !current) notFound();

  return (
    <>
      <Link className="cms-back" href="/admin/archivo">
        Volver al archivo
      </Link>
      <h1>{current ? current.title : "Nueva pieza"}</h1>
      {error ? <p className="form-note">{error}</p> : null}
      <EditorForm action={saveGalleryAction}>
        {current ? <input type="hidden" name="slug" value={current.slug} /> : null}
        <label className="field">
          <span>Título</span>
          <input name="title" defaultValue={current?.title ?? ""} required />
        </label>
        <ImageFields url={current?.imageUrl} alt={current?.imageAlt} />
        <label className="field">
          <span>Colección</span>
          <select name="collectionSlug" defaultValue={current?.collectionSlug ?? ""}>
            <option value="">Sin colección</option>
            {collections.map((collection) => (
              <option key={collection.slug} value={collection.slug}>
                {collection.name}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Orden</span>
          <input name="sortOrder" type="number" defaultValue={current?.sortOrder ?? 0} />
        </label>
        <label className="field cms-check">
          <input type="checkbox" name="published" defaultChecked={current?.published !== false} />
          <span>Visible en la web</span>
        </label>
      </EditorForm>
      {current ? <DeleteButton kind="gallery" slug={current.slug} /> : null}
    </>
  );
}
