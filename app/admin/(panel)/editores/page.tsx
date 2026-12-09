import type { Metadata } from "next";
import { addEditorAction, removeEditorAction } from "@/app/admin/editor-actions";
import { listEditors } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Editores" };

export default async function EditorsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; guardado?: string }>;
}) {
  const { error, guardado } = await searchParams;
  const editors = await listEditors();

  return (
    <>
      <h1>Editores</h1>
      <p className="cms-muted">
        Colecciones, modelos, archivo, leads y fotos se guardan en tu proyecto de Supabase. El catálogo técnico sigue
        en la base de Hauka y no se edita desde aquí.
      </p>
      {guardado ? <p className="form-note">Correo autorizado.</p> : null}
      {error ? <p className="form-note">{error}</p> : null}
      {editors === null ? (
        <p>
          Tu proyecto ya está enlazado. Hasta que se ejecuten las migraciones, el CMS sigue guardando en este equipo.
          Después, aquí autorizas correos que ya existan en Authentication.
        </p>
      ) : (
        <>
          <p className="cms-muted">
            Crea primero el usuario en Authentication de tu proyecto basque-wood. Después escribe aquí el mismo correo.
            Autorizar el correo no crea la contraseña.
          </p>
          <ul className="cms-list cms-editors">
            {editors.map((editor) => (
              <li key={editor.email}>
                <strong>{editor.email}</strong>
                <form action={removeEditorAction}>
                  <input type="hidden" name="email" value={editor.email} />
                  <button type="submit">Quitar</button>
                </form>
              </li>
            ))}
          </ul>
          <form className="form cms-form" action={addEditorAction}>
            <label className="field">
              <span>Correo</span>
              <input name="email" type="email" required placeholder="persona@basquewood.eu" />
            </label>
            <button className="button button-fill" type="submit">
              Autorizar
            </button>
          </form>
        </>
      )}
    </>
  );
}
