"use server";

import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { catalogCredentials } from "@/lib/catalog-access";
import { technicalCatalogUrl } from "@/lib/catalogs";

export type CatalogState = { ok: true } | { ok: false; error: string } | null;

export async function loginToCatalog(
  _previous: CatalogState,
  formData: FormData,
): Promise<CatalogState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length === 0) {
    return { ok: false, error: "Escribe el correo y la contraseña del distribuidor." };
  }

  const testEmail = process.env.CATALOG_TEST_EMAIL?.trim().toLowerCase();
  const testPassword = process.env.CATALOG_TEST_PASSWORD ?? "";
  if (testEmail && testPassword && email === testEmail && password === testPassword) {
    await grantCatalogAccess();
    redirect(technicalCatalogUrl);
  }

  const credentials = catalogCredentials();
  if (!credentials) {
    return {
      ok: false,
      error: "El acceso de distribuidores todavía no está conectado a Supabase.",
    };
  }

  const db = createClient(credentials.url, credentials.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) {
    const message = error.message.toLowerCase();
    if (message.includes("confirm")) {
      return { ok: false, error: "Ese correo todavía no está confirmado." };
    }
    return { ok: false, error: "Correo o contraseña incorrectos." };
  }

  await grantCatalogAccess();
  redirect(technicalCatalogUrl);
}

async function grantCatalogAccess() {
  const jar = await cookies();
  jar.set("bw_distributor", "granted", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}
