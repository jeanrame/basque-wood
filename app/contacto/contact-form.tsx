"use client";

import { useActionState, useState } from "react";
import { submitLead, type LeadState } from "@/app/contacto/actions";
import { visitorRegions, visitorRoles } from "@/lib/contact-options";

const initialState: LeadState = null;

export function ContactForm() {
  const [state, action, pending] = useActionState(submitLead, initialState);
  const [role, setRole] = useState<string>(visitorRoles[0]);

  if (state?.ok) {
    return <p className="form-note">Hemos recibido tu mensaje. Te responderemos desde el atelier.</p>;
  }

  return (
    <form className="form" action={action}>
      <label className="field">
        <span>Nombre</span>
        <input name="name" autoComplete="name" placeholder="Tu nombre y apellidos" required />
      </label>
      <label className="field">
        <span>Correo</span>
        <input name="email" type="email" autoComplete="email" placeholder="Tu correo electrónico" required />
      </label>
      <label className="field">
        <span>¿Qué te describe mejor?</span>
        <select name="role" value={role} onChange={(event) => setRole(event.target.value)} required>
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
        <span>¿Desde dónde nos visitas?</span>
        <select name="region" defaultValue="" required>
          <option value="" disabled>
            Elige una comunidad
          </option>
          {visitorRegions.map((region) => (
            <option key={region}>{region}</option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Mensaje</span>
        <textarea name="message" placeholder="Cuéntanos sobre tu proyecto" required />
      </label>
      <button className="button button-fill" type="submit" disabled={pending}>
        {pending ? "Enviando…" : "Enviar mensaje →"}
      </button>
      <p className="form-note" role="status">
        {state?.ok === false ? state.error : ""}
      </p>
    </form>
  );
}
