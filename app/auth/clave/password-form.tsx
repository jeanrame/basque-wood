"use client";

import { useActionState } from "react";
import { setPassword, type LoginState } from "@/app/admin/auth-actions";

export function PasswordForm() {
  const [state, action, pending] = useActionState(setPassword, null as LoginState);

  return (
    <form className="form cms-form" action={action}>
      <label className="field">
        <span>Contraseña</span>
        <input name="password" type="password" autoComplete="new-password" minLength={8} required />
      </label>
      <label className="field">
        <span>Repite la contraseña</span>
        <input name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      </label>
      <button className="button button-fill" type="submit" disabled={pending}>
        {pending ? "Guardando…" : "Guardar y entrar"}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
    </form>
  );
}
