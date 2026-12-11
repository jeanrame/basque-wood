import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { NoticeToast } from "@/components/admin/notice-toast";
import { PendingButton } from "@/components/admin/pending-button";
import { RoleSelect } from "@/components/admin/role-select";
import { UserTableRow } from "@/components/admin/user-table-row";
import { addEditorAction } from "@/app/admin/editor-actions";
import { listEditors } from "@/lib/cms/content";
import { editorPresence } from "@/lib/cms/invite";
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
      <p className="cms-muted">Las personas que entran al panel y su rol.</p>
      <NoticeToast message={notice} tone={error && !guardado ? "error" : "ok"} />
      {editors === null ? (
        <p>En este equipo el CMS sigue en local y no hay usuarios que asignar.</p>
      ) : (
        <>
          <form className="cms-invite-card" action={addEditorAction}>
            <h2>Invitar persona</h2>
            <p>Recibirá un correo para entrar al panel.</p>
            <div className="cms-invite-row">
              <label>
                <span>Email</span>
                <input name="email" type="email" required placeholder="persona@basquewood.eu" />
              </label>
              <label>
                <span>Nombre</span>
                <input name="fullName" placeholder="Nombre" />
              </label>
              <label>
                <span>Rol</span>
                <RoleSelect />
              </label>
              <PendingButton className="button button-fill" idle="Invitar" pending="Enviando…" />
            </div>
          </form>
          <div className="cms-users">
            <table>
              <thead>
                <tr>
                  <th>Persona</th>
                  <th>Rol</th>
                  <th>Activo</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {editors.map((editor) => {
                  const state = presence?.get(editor.email.toLowerCase());
                  return (
                    <UserTableRow
                      key={editor.email}
                      email={editor.email}
                      fullName={state?.fullName ?? ""}
                      role={editor.role}
                      active={editor.active}
                      self={editor.email.toLowerCase() === session.email}
                      pending={presence !== null && !state?.accepted}
                    />
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
