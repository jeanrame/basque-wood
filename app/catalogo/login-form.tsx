"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginToCatalog, type CatalogState } from "@/app/catalogo/actions";

export function CatalogLoginForm() {
  const [state, action, pending] = useActionState(loginToCatalog, null as CatalogState);
  const [visible, setVisible] = useState(false);

  return (
    <form className="form distributor-form" action={action}>
      <label className="field">
        <span>Correo electrónico</span>
        <input name="email" type="email" autoComplete="email" placeholder="Correo electrónico" required />
      </label>
      <label className="field">
        <span>Contraseña</span>
        <span className="password-line">
          <input
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
          />
          <button type="button" onClick={() => setVisible((value) => !value)}>
            {visible ? "Ocultar" : "Mostrar"}
          </button>
        </span>
      </label>
      <p className="form-links">
        <a href="mailto:proyectos@basquewood.eu?subject=Acceso%20de%20distribuidor">
          ¿Olvidaste tu contraseña?
        </a>
      </p>
      <button className="button button-fill" type="submit" disabled={pending}>
        {pending ? "Entrando…" : "Iniciar sesión"}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
      <p className="form-links">
        ¿No tienes acceso?
        <Link href="/contacto">Solicitar acceso</Link>
      </p>
    </form>
  );
}
