import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RoleSelect } from "@/components/admin/role-select";
import { addEditorAction, removeEditorAction, resendEditorInviteAction, updateEditorAction } from "@/app/admin/editor-actions";
import { listEditors } from "@/lib/cms/content";
import { requireEditor } from "@/lib/cms/session";

export const metadata: Metadata = { title: "Usuarios" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; guardado?: string }>;
}) {
  const session = await requireEditor();
  if (session.role !== "admin") redirect("/admin");
  const { error, guardado } = await searchParams;
  const editors = await listEditors();

  return (
    <>
      <h1>Usuarios</h1>
      <p className="cms-muted">
        Un administrador gestiona quién entra. Un editor cambia colecciones, modelos, archivo, proyectos y fotos. Un
        lector solo consulta.
      </p>
      {guardado === "invitado" ? (
        <p className="form-note">Invitación enviada. Si no aparece en unos minutos, revisa el spam o reenvía el enlace.</p>
      ) : guardado ? (
        <p className="form-note">Acceso actualizado.</p>
      ) : null}
      {error ? <p className="form-note">{error}</p> : null}
      {editors === null ? (
        <p>En este equipo el CMS sigue en local y no hay usuarios que asignar.</p>
      ) : (
        <>
          <p className="cms-muted">
            Al invitar, esa persona recibe un enlace para entrar. No hace falta crear la contraseña antes.
          </p>
          <ul className="cms-list">
            {editors.map((editor) => {
              const self = editor.email === session.email;
              return (
                <li className="cms-user-row" key={editor.email}>
                  <strong>
                    {editor.email}
                    {self ? " (tú)" : ""}
                  </strong>
                  <form action={updateEditorAction}>
                    <input type="hidden" name="email" value={editor.email} />
                    <RoleSelect value={editor.role} disabled={self} />
                    <label className="cms-check">
                      <input type="checkbox" name="active" defaultChecked={editor.active} disabled={self} />
                      <span>Activo</span>
                    </label>
                    {self ? null : (
                      <button className="button button-line" type="submit">
                        Guardar
                      </button>
                    )}
                  </form>
                  {self ? null : (
                    <form action={resendEditorInviteAction}>
                      <input type="hidden" name="email" value={editor.email} />
                      <button type="submit">Reenviar enlace</button>
                    </form>
                  )}
                  {self ? null : (
                    <form action={removeEditorAction}>
                      <input type="hidden" name="email" value={editor.email} />
                      <button type="submit">Quitar</button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
          <form className="form cms-form" action={addEditorAction}>
            <label className="field">
              <span>Correo</span>
              <input name="email" type="email" required placeholder="persona@basquewood.eu" />
            </label>
            <label className="field">
              <span>Rol</span>
              <RoleSelect />
            </label>
            <button className="button button-fill" type="submit">
              Invitar
            </button>
          </form>
        </>
      )}
    </>
  );
}
