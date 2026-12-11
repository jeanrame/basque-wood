import { editorRoles, roleLabel, type EditorRole } from "@/lib/cms/roles";

export function RoleSelect({
  value,
  disabled,
  form,
}: {
  value?: EditorRole;
  disabled?: boolean;
  form?: string;
}) {
  return (
    <select name="role" form={form} defaultValue={value ?? "editor"} disabled={disabled} aria-label="Rol">
      {editorRoles.map((role) => (
        <option key={role} value={role}>
          {roleLabel(role)}
        </option>
      ))}
    </select>
  );
}
