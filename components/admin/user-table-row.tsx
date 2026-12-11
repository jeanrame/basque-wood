"use client";

import { AccessLinkButton } from "@/components/admin/access-link-button";
import { PendingButton } from "@/components/admin/pending-button";
import { RemoveAccessButton } from "@/components/admin/remove-access-button";
import { RoleSelect } from "@/components/admin/role-select";
import { removeEditorAction, resendEditorInviteAction, updateEditorAction } from "@/app/admin/editor-actions";
import type { EditorRole } from "@/lib/cms/roles";

export function UserTableRow({
  email,
  fullName,
  role,
  active,
  self,
  pending,
}: {
  email: string;
  fullName: string;
  role: EditorRole;
  active: boolean;
  self: boolean;
  pending: boolean;
}) {
  const formId = `usuario-${email.replace(/[^a-z0-9]/gi, "-")}`;
  const title = fullName || email;

  return (
    <tr>
      <td>
        <strong>
          {title}
          {self ? " (tú)" : ""}
        </strong>
        {fullName ? <span className="cms-person-mail">{email}</span> : null}
        {pending && !self ? (
          <div className="cms-pending">
            <span>Invitación pendiente</span>
            <form action={resendEditorInviteAction}>
              <input type="hidden" name="email" value={email} />
              <PendingButton className="cms-text-button" idle="Reenviar" pending="Enviando…" />
            </form>
            <AccessLinkButton email={email} quiet />
          </div>
        ) : null}
      </td>
      <td>
        <form id={formId} action={updateEditorAction} onChange={(event) => event.currentTarget.requestSubmit()}>
          <input type="hidden" name="email" value={email} />
          <RoleSelect value={role} disabled={self} />
        </form>
      </td>
      <td>
        <input
          form={formId}
          type="checkbox"
          name="active"
          aria-label={`Activo para ${email}`}
          defaultChecked={active}
          disabled={self}
          onChange={(event) => {
            if (!self) event.currentTarget.form?.requestSubmit();
          }}
        />
      </td>
      <td className="cms-users-end">
        {self ? null : (
          <form action={removeEditorAction}>
            <input type="hidden" name="email" value={email} />
            <RemoveAccessButton email={title} />
          </form>
        )}
      </td>
    </tr>
  );
}
