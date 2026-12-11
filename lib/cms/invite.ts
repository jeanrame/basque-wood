import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/supabase/env";

function serviceKey() {
  const value = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  if (!value || value === "[SENSITIVE]") return "";
  return value;
}

const publicCallback = "https://basque-wood.vercel.app/auth/callback";

function siteOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ?? "";
  if (configured && !configured.includes("vercel.app")) return configured;
  return "https://basque-wood.vercel.app";
}

function inviteRedirectUrl() {
  return `${siteOrigin()}/auth/callback`;
}

function confirmUrl() {
  return `${siteOrigin()}/auth/confirm`;
}

function inviteError(message: string) {
  const text = message.toLowerCase();
  if (text.includes("rate limit") || text.includes("over_email_send_rate_limit")) {
    return "Supabase limitó los correos. Usa Copiar enlace y mándaselo tú, o espera unos minutos.";
  }
  if (text.includes("redirect")) {
    return `Supabase rechazó el enlace de retorno. En Authentication → URL Configuration añade ${publicCallback}.`;
  }
  if (
    text.includes("already") ||
    text.includes("registered") ||
    text.includes("already been registered")
  ) {
    return "exists";
  }
  if (text.includes("sending") || text.includes("smtp") || text.includes("mail")) {
    return "Supabase no pudo entregar el correo. Revisa la carpeta de spam. Si no llega, el proyecto necesita un SMTP propio.";
  }
  return `No se pudo enviar la invitación. ${message}`;
}

function adminClient() {
  const env = supabaseEnv();
  const key = serviceKey();
  if (!env || !key) return null;
  return createClient(env.url, key, {
    auth: { persistSession: false, autoRefreshToken: false, flowType: "implicit" },
  });
}

export async function sendEditorInvite(email: string, fullName = "") {
  const admin = adminClient();
  if (!admin) throw new Error("El servidor no puede enviar invitaciones todavía.");

  const redirectTo = inviteRedirectUrl();
  const name = fullName.trim();
  const data = name ? { full_name: name } : undefined;
  const invited = await admin.auth.admin.inviteUserByEmail(email, { redirectTo, data });
  if (!invited.error) return;

  const mapped = inviteError(invited.error.message);
  if (mapped !== "exists") throw new Error(mapped);

  if (name) {
    const existing = await findAuthUser(email);
    if (existing) {
      await admin.auth.admin.updateUserById(existing.id, {
        user_metadata: { ...existing.user_metadata, full_name: name },
      });
    }
  }

  const magic = await admin.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo, shouldCreateUser: false },
  });
  if (magic.error) throw new Error(inviteError(magic.error.message));
}

async function findAuthUser(email: string) {
  const admin = adminClient();
  if (!admin) return null;
  const normalized = email.trim().toLowerCase();
  for (let page = 1; page <= 10; page += 1) {
    const listed = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (listed.error || listed.data.users.length === 0) return null;
    const user = listed.data.users.find((item) => item.email?.toLowerCase() === normalized);
    if (user) return user;
    if (listed.data.users.length < 200) return null;
  }
  return null;
}

export type EditorPresence = {
  accepted: boolean;
  lastSignInAt: string | null;
  fullName: string;
};

export async function editorPresence(emails: string[]) {
  const admin = adminClient();
  if (!admin || emails.length === 0) return null;
  const wanted = new Set(emails.map((email) => email.toLowerCase()));
  const found = new Map<string, EditorPresence>();

  for (let page = 1; page <= 10; page += 1) {
    const listed = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (listed.error) return found.size === 0 ? null : found;
    if (listed.data.users.length === 0) break;
    for (const user of listed.data.users) {
      const email = user.email?.toLowerCase();
      if (!email || !wanted.has(email)) continue;
      const storedName = user.user_metadata?.full_name;
      found.set(email, {
        accepted: Boolean(user.last_sign_in_at),
        lastSignInAt: user.last_sign_in_at ?? null,
        fullName: typeof storedName === "string" ? storedName.trim() : "",
      });
    }
    if (listed.data.users.length < 200 || found.size === wanted.size) break;
  }

  return found;
}

export async function revokeEditorAuth(email: string) {
  const admin = adminClient();
  if (!admin) throw new Error("El servidor no puede quitar el acceso todavía.");
  const normalized = email.trim().toLowerCase();

  for (let page = 1; page <= 10; page += 1) {
    const listed = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (listed.error) throw new Error("No se pudo cerrar la cuenta. Sigue pudiendo entrar.");
    const user = listed.data.users.find((item) => item.email?.toLowerCase() === normalized);
    if (user) {
      const removed = await admin.auth.admin.deleteUser(user.id, false);
      if (removed.error) throw new Error("No se pudo quitar la cuenta. Sigue pudiendo entrar.");
      return;
    }
    if (listed.data.users.length < 200) return;
  }
}

export async function createEditorAccessLink(email: string) {
  const admin = adminClient();
  if (!admin) throw new Error("El servidor no puede crear el enlace todavía.");

  const redirectTo = inviteRedirectUrl();
  const types = ["magiclink", "recovery", "invite"] as const;
  let lastError = "Supabase no devolvió el enlace.";
  for (const type of types) {
    const created = await admin.auth.admin.generateLink({ type, email, options: { redirectTo } });
    const token = created.data.properties?.hashed_token;
    const kind = created.data.properties?.verification_type;
    if (token && kind) {
      const link = new URL(confirmUrl());
      link.searchParams.set("token_hash", token);
      link.searchParams.set("type", kind);
      return link.toString();
    }
    if (created.error) {
      const mapped = inviteError(created.error.message);
      if (mapped !== "exists") lastError = mapped;
    }
  }
  throw new Error(lastError);
}
