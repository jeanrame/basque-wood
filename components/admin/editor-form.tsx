"use client";

import { useActionState } from "react";
import type { EditorState } from "@/app/admin/content-actions";

export function EditorForm({
  action,
  children,
  submitLabel = "Guardar",
}: {
  action: (state: EditorState, formData: FormData) => Promise<EditorState>;
  children: React.ReactNode;
  submitLabel?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form className="form cms-form" action={formAction}>
      {children}
      <button className="button button-fill" type="submit" disabled={pending}>
        {pending ? "Guardando…" : submitLabel}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
    </form>
  );
}
