export const editorRoles = ["viewer", "editor", "admin"] as const;

export type EditorRole = (typeof editorRoles)[number];

export function isEditorRole(value: string): value is EditorRole {
  return editorRoles.includes(value as EditorRole);
}

export function normalizeRole(value: unknown): EditorRole {
  return typeof value === "string" && isEditorRole(value) ? value : "viewer";
}

export function roleLabel(role: EditorRole) {
  if (role === "admin") return "Administrador";
  if (role === "editor") return "Editor";
  return "Lector";
}

export function canWrite(role: EditorRole) {
  return role === "admin" || role === "editor";
}
