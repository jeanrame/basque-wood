"use client";

import { useActionState } from "react";
import { setPassword, type LoginState } from "@/app/admin/auth-actions";
import { PasswordField } from "@/components/admin/password-field";

export function PasswordForm() {
  const [state, action, pending] = useActionState(setPassword, null as LoginState);

  return (
    <form className="form cms-form" action={action}>
      <PasswordField label="Contraseña" name="password" autoComplete="new-password" minLength={8} />
      <PasswordField label="Repite la contraseña" name="confirm" autoComplete="new-password" minLength={8} />
      <button className="button button-fill" type="submit" disabled={pending}>
        {pending ? "Guardando…" : "Guardar y entrar"}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
    </form>
  );
}
