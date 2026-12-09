"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/admin/auth-actions";

export function LoginForm({ remote }: { remote: boolean }) {
  const [state, action, pending] = useActionState(login, null as LoginState);

  return (
    <form className="form cms-form" action={action}>
      <label className="field">
        <span>Correo</span>
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="field">
        <span>Contraseña</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="button button-fill" type="submit" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
      <p className="cms-help">
        {remote
          ? "El acceso usa tu usuario de Supabase. El contenido y las fotos se guardan en tu proyecto. Solo los correos de bw_editors pueden editar."
          : "En este equipo el CMS guarda los cambios en local. La contraseña es CMS_EDITOR_PASSWORD."}
      </p>
    </form>
  );
}
