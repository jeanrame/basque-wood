import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/supabase/env";
import { websiteDatabaseReady } from "@/lib/supabase/ready";

export type EditorSession = {
  email: string;
  mode: "local" | "supabase";
};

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

export async function getEditorSession(): Promise<EditorSession | null> {
  if (supabaseEnv() && (await websiteDatabaseReady())) {
    const supabase = await createSupabaseServerClient();
    const { data } = await supabase.auth.getUser();
    const email = data.user?.email?.toLowerCase();
    if (!email) return null;
    const { data: editor, error } = await supabase
      .from("bw_editors")
      .select("email")
      .eq("email", email)
      .maybeSingle();
    if (error || !editor) return null;
    return { email, mode: "supabase" };
  }

  const jar = await cookies();
  const email = readEditorCookie(jar.get(cookieName)?.value);
  if (!email) return null;
  return { email, mode: "local" };
}

export async function requireEditor() {
  const session = await getEditorSession();
  if (!session) redirect("/admin/login");
  return session;
}

export { cookieName };
