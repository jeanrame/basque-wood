import { editorRoles, roleLabel, type EditorRole } from "@/lib/cms/roles";

export function RoleSelect({ value, disabled }: { value?: EditorRole; disabled?: boolean }) {
  return (
    <select name="role" defaultValue={value ?? "editor"} disabled={disabled} aria-label="Rol">
      {editorRoles.map((role) => (
        <option key={role} value={role}>
          {roleLabel(role)}
        </option>
      ))}
    </select>
  );
}
