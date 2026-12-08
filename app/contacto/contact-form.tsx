"use client";

import { useActionState } from "react";
import { submitLead, type LeadState } from "@/app/contacto/actions";

const initialState: LeadState = null;

export function ContactForm() {
  const [state, action, pending] = useActionState(submitLead, initialState);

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
        <span>Tipo de proyecto</span>
        <select name="projectType" defaultValue="Vivienda" required>
          <option>Vivienda</option>
          <option>Arquitectura</option>
          <option>Interiorismo</option>
          <option>Otro</option>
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
