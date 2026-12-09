import type { Metadata } from "next";
import { EditorForm } from "@/components/admin/editor-form";
import { saveAtelierAction } from "@/app/admin/content-actions";
import { editorAtelier } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Atelier" };

export default async function AtelierAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ guardado?: string }>;
}) {
  const atelier = await editorAtelier();
  const { guardado } = await searchParams;

  return (
    <>
      <h1>Atelier</h1>
      {guardado ? <p className="form-note">Datos guardados.</p> : null}
      <EditorForm action={saveAtelierAction}>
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
      </EditorForm>
    </>
  );
}
