"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { submitLead, type LeadState } from "@/app/contacto/actions";
import { visitorRegions, visitorRoles } from "@/lib/contact-options";

const initialState: LeadState = null;

export function ContactForm() {
  const [state, action, pending] = useActionState(submitLead, initialState);
  const [role, setRole] = useState("");

  if (state?.ok) {
    return <p className="form-note">Hemos recibido tu consulta. Te responderemos desde el atelier.</p>;
  }

  return (
    <form className="form" action={action}>
      <div className="field-row">
        <label className="field">
          <span>Nombre</span>
          <input name="firstName" autoComplete="given-name" placeholder="Tu nombre" required />
        </label>
        <label className="field">
          <span>Apellido</span>
          <input name="lastName" autoComplete="family-name" placeholder="Tu apellido" required />
        </label>
      </div>
      <label className="field">
        <span>Teléfono</span>
        <input name="phone" type="tel" autoComplete="tel" placeholder="Tu teléfono" required />
      </label>
      <label className="field">
        <span>E-mail</span>
        <input name="email" type="email" autoComplete="email" placeholder="Tu correo electrónico" required />
      </label>
      <label className="field">
        <span>Nombre de Empresa</span>
        <input name="company" autoComplete="organization" placeholder="Empresa" required />
      </label>
      <label className="field">
        <span>Su cargo</span>
        <select name="role" value={role} onChange={(event) => setRole(event.target.value)} required>
          <option value="" disabled>
            Elige una opción
          </option>
          {visitorRoles.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>
      {role === "Otro" ? (
        <label className="field">
          <span>Cuéntanos cuál</span>
          <input name="roleDetail" placeholder="Tu perfil" required />
        </label>
      ) : null}
      <label className="field">
        <span>¿De dónde nos visitas?</span>
        <select name="region" defaultValue="" required>
          <option value="" disabled>
            Listado de países / Regiones
          </option>
          {visitorRegions.map((region) => (
            <option key={region}>{region}</option>
          ))}
        </select>
      </label>
      <div className="field-row">
        <label className="field">
          <span>Dirección Postal</span>
          <input name="address" autoComplete="street-address" placeholder="Dirección" required />
        </label>
        <label className="field">
          <span>Código Postal</span>
          <input name="postalCode" autoComplete="postal-code" placeholder="Código" required />
        </label>
      </div>
      <label className="field">
        <span>Mensaje</span>
        <textarea name="message" placeholder="Cuéntanos sobre tu proyecto" required />
      </label>
      <label className="consent">
        <input name="privacy" type="checkbox" required />
        <span>
          Estoy de acuerdo en que Basque Wood puede almacenar y procesar mis datos personales de
          acuerdo con su <Link href="/privacidad">política de privacidad</Link> *
        </span>
      </label>
      <button className="button button-dark" type="submit" disabled={pending}>
        {pending ? "Enviando…" : "Enviar consulta →"}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
    </form>
  );
}
