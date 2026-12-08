"use client";

import { useActionState } from "react";
import { loginToCatalog, type CatalogState } from "@/app/catalogo/actions";

export function CatalogLoginForm() {
  const [state, action, pending] = useActionState(loginToCatalog, null as CatalogState);

  if (state?.ok) {
    return <p className="form-note">Acceso concedido. Ya puedes consultar el catálogo técnico.</p>;
  }

  return (
    <form className="form" action={action}>
      <label className="field">
        <span>Correo</span>
        <input name="email" type="email" autoComplete="email" placeholder="Tu correo electrónico" required />
      </label>
      <label className="field">
        <span>Contraseña</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      <button className="button button-fill" type="submit" disabled={pending}>
        {pending ? "Entrando…" : "Entrar al catálogo →"}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
    </form>
  );
}
