import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { normalizeRole, type EditorRole } from "@/lib/cms/roles";
import { supabaseEnv } from "@/lib/supabase/env";
import { websiteDatabaseReady } from "@/lib/supabase/ready";

export type EditorSession = {
  email: string;
  mode: "local" | "supabase";
  role: EditorRole;
};

type EditorRow = { role: EditorRole; active: boolean };

function missingPermissionColumns(message: string) {
  return (
    (message.includes("role") || message.includes("active")) &&
    (message.includes("schema cache") || message.includes("Could not find") || message.includes("column"))
  );
}

const cookieName = "bw_editor";

function password() {
  return process.env.CMS_EDITOR_PASSWORD?.trim() ?? "";
}

function sign(email: string) {
  return createHmac("sha256", password()).update(email).digest("base64url");
}

export function editorCookieValue(email: string) {
  const normalized = email.toLowerCase();
  return `${Buffer.from(normalized).toString("base64url")}.${sign(normalized)}`;
}

export function readEditorCookie(value: string | undefined) {
  if (!value || !password()) return null;
  const [emailPart, mac] = value.split(".");
  if (!emailPart || !mac) return null;
  const email = Buffer.from(emailPart, "base64url").toString("utf8");
  const expected = sign(email);
  const actual = Buffer.from(mac);
  const control = Buffer.from(expected);
  if (actual.length !== control.length || !timingSafeEqual(actual, control)) return null;
  return email;
}

export async function readEditorAccess(
  email: string,
): Promise<EditorRow | null | "missing"> {
  const supabase = await createSupabaseServerClient();
  const full = await supabase
    .from("bw_editors")
    .select("role, active")
    .eq("email", email)
    .maybeSingle();
  if (full.error && missingPermissionColumns(full.error.message)) {
    const basic = await supabase.from("bw_editors").select("email").eq("email", email).maybeSingle();
    if (basic.error) return "missing";
    return basic.data ? { role: "admin", active: true } : null;
  }
  if (full.error) return "missing";
  if (!full.data) return null;
  return {
    role: normalizeRole(full.data.role),
    active: full.data.active !== false,
  };
}

export async function getEditorSession(): Promise<EditorSession | null> {
  if (supabaseEnv() && (await websiteDatabaseReady())) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    const email = data.user?.email?.toLowerCase();
    if (!email) return null;
    const access = await readEditorAccess(email);
    if (access === "missing" || !access || !access.active) return null;
    return { email, mode: "supabase", role: access.role };
  }

  const jar = await cookies();
  const email = readEditorCookie(jar.get(cookieName)?.value);
  if (!email) return null;
  return { email, mode: "local", role: "admin" };
}

export async function requireEditor() {
  const session = await getEditorSession();
  if (!session) redirect("/admin/login");
  return session;
}

export async function requireWriter() {
  const session = await requireEditor();
  if (session.role === "viewer") {
    throw new Error("Tu rol es de lectura. No puedes guardar cambios.");
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireEditor();
  if (session.role !== "admin") {
    throw new Error("Solo un administrador puede gestionar usuarios.");
  }
  return session;
}

export { cookieName };
