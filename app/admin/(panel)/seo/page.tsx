import type { Metadata } from "next";
import { BasqueNote } from "@/components/admin/basque-note";
import { EditorForm } from "@/components/admin/editor-form";
import { saveSiteSeoAction } from "@/app/admin/content-actions";
import { editorSiteSeo } from "@/lib/cms/content";

export const metadata: Metadata = { title: "SEO" };

export default async function SeoAdminPage() {
  const seo = await editorSiteSeo();

  return (
    <>
      <header className="cms-heading">
        <h1>SEO</h1>
        <a className="button" href="/" target="_blank" rel="noopener noreferrer">
          Ver página
        </a>
      </header>
      <p className="cms-muted">
        Cómo se presenta el sitio en Google y cuando alguien comparte el enlace. Cada colección, modelo, pieza y
        proyecto tiene además su propio título y descripción.
      </p>
      <EditorForm action={saveSiteSeoAction}>
        <BasqueNote />
        <label className="field">
          <span>Título del sitio</span>
          <input name="seoTitle" maxLength={70} defaultValue={seo.seoTitle} placeholder="Cocinas de madera a medida en Navarra" />
        </label>
        <label className="field">
          <span>Título del sitio · euskera</span>
          <input name="seoTitleEu" maxLength={70} defaultValue={seo.seoTitleEu} />
        </label>
        <label className="field">
          <span>Descripción</span>
          <textarea name="seoDescription" maxLength={160} rows={3} defaultValue={seo.seoDescription} />
        </label>
        <label className="field">
          <span>Descripción · euskera</span>
          <textarea name="seoDescriptionEu" maxLength={160} rows={3} defaultValue={seo.seoDescriptionEu} />
        </label>
        <label className="field">
          <span>Imagen al compartir</span>
          <input name="shareImage" defaultValue={seo.shareImage} placeholder="/images/hero.jpg" />
        </label>
        <label className="field">
          <span>O sube un archivo</span>
          <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
        </label>
      </EditorForm>
    </>
  );
}
