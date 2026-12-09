"use server";

import { visitorRegions, visitorRoles } from "@/lib/contact-options";
import { createLead } from "@/lib/content";

export type LeadState = { ok: true } | { ok: false; error: string } | null;

const roles = new Set<string>(visitorRoles);
const regions = new Set<string>(visitorRegions);

export async function submitLead(_previous: LeadState, formData: FormData): Promise<LeadState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();
  const roleDetail = String(formData.get("roleDetail") ?? "").trim();
  const region = String(formData.get("region") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (name.length < 2) return { ok: false, error: "Escribe tu nombre." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: "Escribe un correo válido." };
  }
  if (!roles.has(role)) return { ok: false, error: "Elige qué te describe mejor." };
  if (role === "Otro" && roleDetail.length < 2) {
    return { ok: false, error: "Cuéntanos cuál es tu perfil." };
  }
  if (!regions.has(region)) return { ok: false, error: "Elige desde dónde nos visitas." };
  if (message.length < 8) return { ok: false, error: "Cuéntanos un poco más sobre el proyecto." };

  try {
    await createLead({ name, email, projectType: role, roleDetail, region, message });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "No se pudo guardar el mensaje.";
    return { ok: false, error: detail };
  }

  return { ok: true };
}
