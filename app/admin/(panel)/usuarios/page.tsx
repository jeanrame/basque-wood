import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccessLinkButton } from "@/components/admin/access-link-button";
import { NoticeToast } from "@/components/admin/notice-toast";
import { PendingButton } from "@/components/admin/pending-button";
import { RemoveAccessButton } from "@/components/admin/remove-access-button";
import { RoleSelect } from "@/components/admin/role-select";
import { addEditorAction, removeEditorAction, resendEditorInviteAction, updateEditorAction } from "@/app/admin/editor-actions";
import { listEditors } from "@/lib/cms/content";
import { editorPresence, type EditorPresence } from "@/lib/cms/invite";
import { requireEditor } from "@/lib/cms/session";

export const metadata: Metadata = { title: "Usuarios" };

const when = new Intl.DateTimeFormat("es", { day: "numeric", month: "short", year: "numeric" });

function statusOf(email: string, presence: Map<string, EditorPresence> | null) {
  const state = presence?.get(email.toLowerCase());
  if (!presence || !state) return { text: "Pendiente", detail: "Aún no entra", accepted: false };
  if (state.accepted) {
    const date = state.lastSignInAt ? when.format(new Date(state.lastSignInAt)) : "";
    return { text: "Ya entra", detail: date ? `Desde el ${date}` : "Aceptó la invitación", accepted: true };
  }
  return { text: "Pendiente", detail: "Aún no entra", accepted: false };
}

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; guardado?: string }>;
}) {
  const session = await requireEditor();
  if (session.role !== "admin") redirect("/admin");
  const { error, guardado } = await searchParams;
  const editors = await listEditors();
  const presence = editors ? await editorPresence(editors.map((editor) => editor.email)) : null;
  const notice =
    guardado === "invitado"
      ? "Invitación enviada. Al abrir el enlace, esa persona elige su contraseña."
      : guardado === "legacy"
        ? "Invitación enviada. Para guardar el rol, ejecuta la migración 0005."
        : guardado === "quitado"
          ? "Acceso quitado. Esa persona ya no puede entrar al CMS."
          : error || (guardado ? "Cambios guardados." : "");

  return (
    <>
      <h1>Usuarios</h1>
      <p className="cms-muted">
        Aquí administras quién entra y con qué rol. Un editor cambia colecciones, modelos, archivo, proyectos y fotos.
        Un lector solo consulta. Quitar acceso cierra la cuenta, aunque ya hubiera elegido contraseña.
      </p>
      <NoticeToast message={notice} tone={error && !guardado ? "error" : "ok"} />
      {editors === null ? (
        <p>En este equipo el CMS sigue en local y no hay usuarios que asignar.</p>
      ) : (
        <>
          <div className="cms-users">
            <table>
              <thead>
                <tr>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Activo</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {editors.map((editor, index) => {
                  const self = editor.email.toLowerCase() === session.email;
                  const formId = `usuario-${index}`;
                  const status = statusOf(editor.email, presence);
                  return (
                    <tr key={editor.email}>
                      <td>
                        <strong>{editor.email}</strong>
                        {self ? <span className="cms-user-you">Tú</span> : null}
                      </td>
                      <td>
                        <RoleSelect value={editor.role} disabled={self} form={formId} />
                      </td>
                      <td>
                        <span className={status.accepted ? "is-in" : "is-wait"}>{status.text}</span>
                        <span className="cms-user-you">{status.detail}</span>
                      </td>
                      <td>
                        <label className="cms-check">
                          <input
                            form={formId}
                            type="checkbox"
                            name="active"
                            aria-label={`Activo para ${editor.email}`}
                            defaultChecked={editor.active}
                            disabled={self}
                          />
                        </label>
                      </td>
                      <td>
                        {self ? (
                          <span className="cms-user-you">Tu cuenta</span>
                        ) : (
                          <div className="cms-user-actions">
                            <form id={formId} action={updateEditorAction}>
                              <input type="hidden" name="email" value={editor.email} />
                              <button className="button button-line" type="submit">
                                Guardar
                              </button>
                            </form>
                            {status.accepted ? null : (
                              <>
                                <form action={resendEditorInviteAction}>
                                  <input type="hidden" name="email" value={editor.email} />
                                  <PendingButton className="button button-line" idle="Reenviar" pending="Enviando…" />
                                </form>
                                <AccessLinkButton email={editor.email} />
                              </>
                            )}
                            <form action={removeEditorAction}>
                              <input type="hidden" name="email" value={editor.email} />
                              <RemoveAccessButton email={editor.email} />
                            </form>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <form className="form cms-form cms-invite" action={addEditorAction}>
            <h2>Invitar a alguien</h2>
            <label className="field">
              <span>Correo</span>
              <input name="email" type="email" required placeholder="persona@basquewood.eu" />
            </label>
            <label className="field">
              <span>Rol</span>
              <RoleSelect />
            </label>
            <PendingButton className="button button-fill" idle="Invitar" pending="Enviando invitación…" />
          </form>
        </>
      )}
    </>
  );
}
