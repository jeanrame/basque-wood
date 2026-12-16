import type { Metadata } from "next";
import { savePhilosophyAction, savePhilosophySectionAction } from "@/app/admin/content-actions";
import { BasqueNote } from "@/components/admin/basque-note";
import { EditorForm } from "@/components/admin/editor-form";
import { SwitchField } from "@/components/admin/switch-field";
import { editorPhilosophy } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Filosofía" };

type PageProps = { searchParams: Promise<{ error?: string }> };

function Pair({
  name,
  label,
  value,
  valueEu,
  area = false,
}: {
  name: string;
  label: string;
  value: string;
  valueEu: string;
  area?: boolean;
}) {
  const Field = area ? "textarea" : "input";
  return (
    <>
      <label className="field">
        <span>{label}</span>
        <Field name={name} defaultValue={value} />
      </label>
      <label className="field">
        <span>{label} · euskera</span>
        <Field name={`${name}Eu`} defaultValue={valueEu} />
      </label>
    </>
  );
}

export default async function PhilosophyAdminPage({ searchParams }: PageProps) {
  const { error } = await searchParams;
  const { enabled, page, pendingMigration } = await editorPhilosophy();

  return (
    <>
      <header className="cms-heading">
        <h1>Filosofía</h1>
        {enabled ? (
          <a className="button" href="/filosofia" target="_blank" rel="noopener noreferrer">
            Ver página
          </a>
        ) : null}
      </header>
      {pendingMigration ? (
        <p className="form-note">Para guardar esta página, ejecuta supabase/migrations/0010_philosophy.sql en Supabase.</p>
      ) : null}
      <form className="cms-section-switch" action={savePhilosophySectionAction}>
        <SwitchField name="philosophyEnabled" label="Sección visible en la web" defaultChecked={enabled} submitOnChange />
        <p className="cms-muted">Desactivada, Filosofía desaparece del menú y la página pública no se abre.</p>
        {error ? <p className="form-note">{error}</p> : null}
      </form>
      <EditorForm action={savePhilosophyAction}>
        <BasqueNote />
        <h2>Apertura</h2>
        <Pair name="line1" label="Primera línea" value={page.line1} valueEu={page.line1Eu} />
        <Pair name="line2" label="Segunda línea" value={page.line2} valueEu={page.line2Eu} />
        <Pair name="lede" label="Entradilla" value={page.lede} valueEu={page.ledeEu} area />
        <Pair name="body" label="Texto" value={page.body} valueEu={page.bodyEu} area />
        <label className="field">
          <span>Foto</span>
          <input name="heroImageUrl" defaultValue={page.heroImageUrl} placeholder="/images/philosophy-wood.jpg" />
        </label>
        <label className="field">
          <span>O sube un archivo</span>
          <input name="heroImage" type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
        </label>
        <Pair name="heroImageAlt" label="Texto de la foto" value={page.heroImageAlt} valueEu={page.heroImageAltEu} />
        <h2>Tres ideas</h2>
        {page.principles.map((item, index) => (
          <fieldset className="cms-choices" key={index}>
            <legend>0{index + 1}</legend>
            <Pair name={`p${index}title`} label="Título" value={item.title} valueEu={item.titleEu} />
            <Pair name={`p${index}text`} label="Texto" value={item.text} valueEu={item.textEu} area />
          </fieldset>
        ))}
        <h2>Materiales</h2>
        <Pair name="matter" label="Etiqueta" value={page.matter} valueEu={page.matterEu} />
        <Pair name="textures" label="Título" value={page.textures} valueEu={page.texturesEu} />
        <Pair name="materialsLede" label="Entradilla" value={page.materialsLede} valueEu={page.materialsLedeEu} area />
        {page.materials.map((item, index) => (
          <fieldset className="cms-choices" key={index}>
            <legend>Material 0{index + 1}</legend>
            <Pair name={`m${index}name`} label="Nombre" value={item.name} valueEu={item.nameEu} />
            <Pair name={`m${index}text`} label="Texto" value={item.text} valueEu={item.textEu} area />
            <label className="field">
              <span>Foto</span>
              <input name={`m${index}imageUrl`} defaultValue={item.imageUrl} />
            </label>
            <label className="field">
              <span>O sube un archivo</span>
              <input name={`m${index}image`} type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
            </label>
          </fieldset>
        ))}
        <Pair name="caption" label="Nota de las fotos" value={page.caption} valueEu={page.captionEu} />
        <h2>SEO</h2>
        <Pair name="seoTitle" label="Título" value={page.seoTitle} valueEu={page.seoTitleEu} />
        <Pair name="seoDescription" label="Descripción" value={page.seoDescription} valueEu={page.seoDescriptionEu} area />
      </EditorForm>
    </>
  );
}
