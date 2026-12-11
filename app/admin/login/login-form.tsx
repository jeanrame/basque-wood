"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/auth-actions";
import { PasswordField } from "@/components/admin/password-field";

export function LoginForm({ remote }: { remote: boolean }) {
  const [state, action, pending] = useActionState(login, null as LoginState);

  return (
    <form className="form cms-form" action={action}>
      <label className="field">
        <span>Correo</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <PasswordField label="Contraseña" name="password" autoComplete="current-password" />
      <button className="button button-fill" type="submit" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
      <p className="cms-help">
        {remote
          ? "La primera vez abres el enlace del correo y eliges tu contraseña. Después entras con ese correo y esa contraseña."
          : "En este equipo el CMS guarda los cambios en local. La contraseña es CMS_EDITOR_PASSWORD."}
      </p>
    </form>
  );
}
