"use server";

import { createLead } from "@/lib/content";

export type LeadState = { ok: true } | { ok: false; error: string } | null;

const projectTypes = new Set(["Vivienda", "Arquitectura", "Interiorismo", "Otro"]);

export async function submitLead(_previous: LeadState, formData: FormData): Promise<LeadState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const projectType = String(formData.get("projectType") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (name.length < 2) return { ok: false, error: "Escribe tu nombre." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Escribe un correo válido." };
  }
  if (!projectTypes.has(projectType)) {
    return { ok: false, error: "Elige el tipo de proyecto." };
  }
  if (message.length < 8) return { ok: false, error: "Cuéntanos un poco más sobre el proyecto." };

  try {
    await createLead({ name, email, projectType, message });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "No se pudo guardar el mensaje.";
    return { ok: false, error: detail };
  }

  return { ok: true };
}
