import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BasqueNote } from "@/components/admin/basque-note";
import { DeleteButton } from "@/components/admin/delete-button";
import { EditorForm } from "@/components/admin/editor-form";
import { ImageFields } from "@/components/admin/image-fields";
import { SeoFields } from "@/components/admin/seo-fields";
import { saveProjectAction } from "@/app/admin/content-actions";
import { editorCollections, editorProjects } from "@/lib/cms/content";

type PageProps = { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string }> };

export const metadata: Metadata = { title: "Proyecto" };

export default async function EditProjectPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { error } = await searchParams;
  const isNew = slug === "nueva";
  const [projects, collections] = await Promise.all([editorProjects(), editorCollections()]);
  const current = isNew ? null : projects.find((item) => item.slug === slug);
  if (!isNew && !current) notFound();
  const selected = new Set(current?.collectionSlugs ?? []);

  return (
    <>
      <Link className="cms-back" href="/admin/proyectos">
        Volver a proyectos
      </Link>
      <h1>{current ? current.title : "Nuevo proyecto"}</h1>
      {error ? <p className="form-note">{error}</p> : null}
      <EditorForm action={saveProjectAction}>
        <BasqueNote />
        {current ? <input type="hidden" name="slug" value={current.slug} /> : null}
        <label className="field">
          <span>Título</span>
          <input name="title" defaultValue={current?.title ?? ""} required />
        </label>
        <label className="field">
          <span>Título · euskera</span>
          <input name="titleEu" defaultValue={current?.titleEu ?? ""} />
        </label>
        <label className="field">
          <span>Resumen</span>
          <textarea name="summary" defaultValue={current?.summary ?? ""} />
        </label>
        <label className="field">
          <span>Resumen · euskera</span>
          <textarea name="summaryEu" defaultValue={current?.summaryEu ?? ""} />
        </label>
        <label className="field">
          <span>Lugar</span>
          <input name="location" defaultValue={current?.location ?? ""} />
        </label>
        <label className="field">
          <span>Lugar · euskera</span>
          <input name="locationEu" defaultValue={current?.locationEu ?? ""} />
        </label>
        <fieldset className="cms-choices">
          <legend>Colecciones</legend>
          <p>Marca las colecciones que incluye este proyecto. Puedes marcar más de una.</p>
          {collections.map((collection) => (
            <label className="field cms-check" key={collection.slug}>
              <input
                type="checkbox"
                name="collectionSlugs"
                value={collection.slug}
                defaultChecked={selected.has(collection.slug)}
              />
              <span>{collection.name}</span>
            </label>
          ))}
        </fieldset>
        <ImageFields url={current?.imageUrl} alt={current?.imageAlt} />
        <input type="hidden" name="sortOrder" value={current?.sortOrder ?? 0} />
        <SeoFields
          title={current?.seoTitle}
          description={current?.seoDescription}
          titleEu={current?.seoTitleEu}
          descriptionEu={current?.seoDescriptionEu}
        />
        <label className="field cms-check">
          <input type="checkbox" name="published" defaultChecked={current?.published !== false} />
          <span>Visible en la web</span>
        </label>
      </EditorForm>
      {current ? <DeleteButton kind="project" slug={current.slug} /> : null}
    </>
  );
}
