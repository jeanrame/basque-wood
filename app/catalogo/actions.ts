"use server";

import { cookies } from "next/headers";

export type CatalogState = { ok: true } | { ok: false; error: string } | null;

export async function loginToCatalog(
  _previous: CatalogState,
  formData: FormData,
): Promise<CatalogState> {
  const expected = process.env.CATALOG_PASSWORD;
  const password = String(formData.get("password") ?? "");
  if (!expected) {
    return { ok: false, error: "El acceso al catálogo técnico todavía no está configurado." };
  }
  if (password.length === 0 || password !== expected) {
    return { ok: false, error: "La contraseña no es correcta." };
  }

  const jar = await cookies();
  jar.set("bw_catalog", "granted", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return { ok: true };
}
