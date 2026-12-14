"use server";

import { visitorRegions, visitorRoles } from "@/lib/contact-options";
import { createLead } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { copy } from "@/lib/i18n/copy";

export type LeadState = { ok: true } | { ok: false; error: string } | null;

const roles = new Set<string>(visitorRoles);
const regions = new Set<string>(visitorRegions);

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

export async function submitLead(_previous: LeadState, formData: FormData): Promise<LeadState> {
  const firstName = field(formData, "firstName");
  const lastName = field(formData, "lastName");
  const phone = field(formData, "phone");
  const email = field(formData, "email");
  const company = field(formData, "company");
  const role = field(formData, "role");
  const roleDetail = field(formData, "roleDetail");
  const region = field(formData, "region");
  const address = field(formData, "address");
  const postalCode = field(formData, "postalCode");
  const message = field(formData, "message");
  const privacy = formData.get("privacy") === "on";
  const locale: Locale = field(formData, "locale") === "eu" ? "eu" : "es";
  const text = copy(locale).contact;

  if (firstName.length < 2) return { ok: false, error: text.errName };
  if (lastName.length < 2) return { ok: false, error: text.errLast };
  if (phone.replace(/\D/g, "").length < 6) return { ok: false, error: text.errPhone };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: text.errEmail };
  }
  if (company.length < 2) return { ok: false, error: text.errCompany };
  if (address.length < 5) return { ok: false, error: text.errAddress };
  if (postalCode.length < 3) return { ok: false, error: text.errPostal };
  if (!roles.has(role)) return { ok: false, error: text.errRole };
  if (role === "Otro" && roleDetail.length < 2) {
    return { ok: false, error: text.errRoleDetail };
  }
  if (!regions.has(region)) return { ok: false, error: text.errRegion };
  if (message.length < 8) return { ok: false, error: text.errMessage };
  if (!privacy) return { ok: false, error: text.errPrivacy };

  const details = [
    `Teléfono: ${phone}`,
    company ? `Empresa: ${company}` : "",
    address ? `Dirección: ${address}` : "",
    postalCode ? `Código postal: ${postalCode}` : "",
  ]
    .filter((line) => line.length > 0)
    .concat("", message)
    .join("\n");

  try {
    await createLead({
      name: `${firstName} ${lastName}`,
      email,
      projectType: role,
      roleDetail: role === "Otro" ? roleDetail : company,
      region,
      message: details,
    });
  } catch (error) {
    const detail = error instanceof Error ? error.message : "No se pudo guardar el mensaje.";
    return { ok: false, error: detail };
  }

  return { ok: true };
}
