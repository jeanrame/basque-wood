import type { Metadata } from "next";
import { BasqueNote } from "@/components/admin/basque-note";
import { EditorForm } from "@/components/admin/editor-form";
import { saveAtelierAction } from "@/app/admin/content-actions";
import { editorAtelier } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Atelier" };

export default async function AtelierAdminPage() {
  const atelier = await editorAtelier();

  return (
    <>
      <header className="cms-heading">
        <h1>Atelier</h1>
        <a className="button" href="/contacto" target="_blank" rel="noopener noreferrer">
          Ver página
        </a>
      </header>
      <EditorForm action={saveAtelierAction}>
        <BasqueNote />
        <label className="field">
          <span>Empresa</span>
          <input name="company" defaultValue={atelier.company} required />
        </label>
        <label className="field">
          <span>Dirección</span>
          <input name="addressLine1" defaultValue={atelier.addressLine1} required />
        </label>
        <label className="field">
          <span>Localidad</span>
          <input name="addressLine2" defaultValue={atelier.addressLine2} required />
        </label>
        <label className="field">
          <span>Teléfono</span>
          <input name="phone" defaultValue={atelier.phone} required />
        </label>
        <label className="field">
          <span>Correo Europa</span>
          <input name="emailEurope" type="email" defaultValue={atelier.emailEurope} required />
        </label>
        <label className="field">
          <span>Correo América / Latam</span>
          <input name="emailLatam" type="email" defaultValue={atelier.emailLatam} required />
        </label>
        <label className="field">
          <span>Texto</span>
          <textarea name="tagline" defaultValue={atelier.tagline} required />
        </label>
        <label className="field">
          <span>Texto · euskera</span>
          <textarea name="taglineEu" defaultValue={atelier.taglineEu ?? ""} />
        </label>
      </EditorForm>
    </>
  );
}
