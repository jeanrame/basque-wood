import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/supabase/env";

function serviceKey() {
  const value = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  if (!value || value === "[SENSITIVE]") return "";
  return value;
}

const publicCallback = "https://basque-wood.vercel.app/auth/callback";

function inviteRedirectUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") ?? "";
  if (configured && !configured.includes("vercel.app")) return `${configured}/auth/callback`;
  return publicCallback;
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

export async function sendEditorInvite(email: string) {
  const admin = adminClient();
  if (!admin) throw new Error("El servidor no puede enviar invitaciones todavía.");

  const redirectTo = inviteRedirectUrl();
  const invited = await admin.auth.admin.inviteUserByEmail(email, { redirectTo });
  if (!invited.error) return;

  const mapped = inviteError(invited.error.message);
  if (mapped !== "exists") throw new Error(mapped);

  const magic = await admin.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: redirectTo, shouldCreateUser: false },
  });
  if (magic.error) throw new Error(inviteError(magic.error.message));
}

export async function createEditorAccessLink(email: string) {
  const admin = adminClient();
  if (!admin) throw new Error("El servidor no puede crear el enlace todavía.");

  const redirectTo = inviteRedirectUrl();
  const types = ["magiclink", "recovery", "invite"] as const;
  let lastError = "Supabase no devolvió el enlace.";
  for (const type of types) {
    const created = await admin.auth.admin.generateLink({ type, email, options: { redirectTo } });
    const link = created.data.properties?.action_link;
    if (link) return link;
    if (created.error) {
      const mapped = inviteError(created.error.message);
      if (mapped !== "exists") lastError = mapped;
    }
  }
  throw new Error(lastError);
}
