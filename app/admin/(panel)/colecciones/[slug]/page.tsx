import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteButton } from "@/components/admin/delete-button";
import { EditorForm } from "@/components/admin/editor-form";
import { ImageFields } from "@/components/admin/image-fields";
import { saveCollectionAction } from "@/app/admin/content-actions";
import { editorCollections } from "@/lib/cms/content";

type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string }> };

export const metadata: Metadata = { title: "Colección" };

export default async function EditCollectionPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { error } = await searchParams;
  const isNew = slug === "nueva";
  const current = isNew ? null : (await editorCollections()).find((item) => item.slug === slug);
  if (!isNew && !current) notFound();

  return (
    <>
      <Link className="cms-back" href="/admin/colecciones">
        Volver a colecciones
      </Link>
      <h1>{current ? current.name : "Nueva colección"}</h1>
      {error ? <p className="form-note">{error}</p> : null}
      <EditorForm action={saveCollectionAction}>
        {current ? <input type="hidden" name="slug" value={current.slug} /> : null}
        <label className="field">
          <span>Nombre</span>
          <input name="name" defaultValue={current?.name ?? ""} required />
        </label>
        <label className="field">
          <span>Resumen</span>
          <textarea name="summary" defaultValue={current?.summary ?? ""} required />
        </label>
        <ImageFields url={current?.imageUrl} alt={current?.imageAlt} />
        <label className="field">
          <span>Orden</span>
          <input name="sortOrder" type="number" defaultValue={current?.sortOrder ?? 0} />
        </label>
        <label className="field cms-check">
          <input type="checkbox" name="published" defaultChecked={current?.published !== false} />
          <span>Visible en la web</span>
        </label>
      </EditorForm>
      {current ? <DeleteButton kind="collection" slug={current.slug} /> : null}
    </>
  );
}
