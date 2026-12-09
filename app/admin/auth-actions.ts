"use server";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cookieName, editorCookieValue, readEditorAccess } from "@/lib/cms/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/supabase/env";
import { websiteDatabaseReady } from "@/lib/supabase/ready";

export type LoginState = { ok: false; error: string } | null;

function sameSecret(input: string, expected: string) {
  const actual = Buffer.from(input);
  const control = Buffer.from(expected);
  if (actual.length !== control.length) return false;
  return timingSafeEqual(actual, control);
}

function rethrowNext(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_")
  ) {
    throw error;
  }
}

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const secret = String(formData.get("password") ?? "");
  if (!email.includes("@") || secret.length === 0) {
    return { ok: false, error: "Escribe un correo y una contraseña." };
  }

  try {
    if (supabaseEnv() && (await websiteDatabaseReady())) {
      const supabase = await createSupabaseServerClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password: secret });
      if (error) return { ok: false, error: "Correo o contraseña incorrectos." };
      const access = await readEditorAccess(email);
      if (access === "missing") {
        await supabase.auth.signOut();
        return {
          ok: false,
          error: "No se pudo comprobar el permiso. Ejecuta las migraciones del sitio en Supabase.",
        };
      }
      if (!access) {
        await supabase.auth.signOut();
        return { ok: false, error: "Esta cuenta no está autorizada para entrar al CMS." };
      }
      if (!access.active) {
        await supabase.auth.signOut();
        return { ok: false, error: "Esta cuenta está desactivada." };
      }
      redirect("/admin");
    }

    const expected = process.env.CMS_EDITOR_PASSWORD?.trim() ?? "";
    if (!expected) {
      return {
        ok: false,
        error: "Define CMS_EDITOR_PASSWORD en .env.local para entrar al CMS en este equipo.",
      };
    }
    if (!sameSecret(secret, expected)) return { ok: false, error: "Correo o contraseña incorrectos." };
    const jar = await cookies();
    jar.set(cookieName, editorCookieValue(email), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
  } catch (error) {
    rethrowNext(error);
    return { ok: false, error: "No se pudo iniciar la sesión." };
  }

  redirect("/admin");
}

export async function setPassword(_state: LoginState, formData: FormData): Promise<LoginState> {
  const secret = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (secret.length < 8) return { ok: false, error: "Usa al menos 8 caracteres." };
  if (secret !== confirm) return { ok: false, error: "Las dos contraseñas tienen que coincidir." };

  try {
    if (!supabaseEnv()) return { ok: false, error: "Supabase no está configurado." };
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) {
      return { ok: false, error: "El enlace venció. Pide que te lo reenvíen desde Usuarios." };
    }
    const { error } = await supabase.auth.updateUser({ password: secret });
    if (error) {
      const text = error.message.toLowerCase();
      if (text.includes("weak") || text.includes("length") || text.includes("at least") || text.includes("short")) {
        return { ok: false, error: "Esa contraseña es demasiado corta o débil. Prueba con otra." };
      }
      return { ok: false, error: "No se pudo guardar la contraseña. Vuelve a abrir el enlace del correo." };
    }
  } catch (error) {
    rethrowNext(error);
    return { ok: false, error: "No se pudo guardar la contraseña." };
  }

  redirect("/admin");
}

export async function logout() {
  if (supabaseEnv()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const jar = await cookies();
  jar.delete(cookieName);
  redirect("/admin/login");
}
