import "server-only";
import { createClient } from "@supabase/supabase-js";
import { siteUrl } from "@/lib/site";
import { supabaseEnv } from "@/lib/supabase/env";

function serviceKey() {
  const value = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  if (!value || value === "[SENSITIVE]") return "";
  return value;
}

function inviteError(message: string) {
  const text = message.toLowerCase();
  if (text.includes("rate limit") || text.includes("over_email_send_rate_limit")) {
    return "Se enviaron demasiados correos seguidos. Espera unos minutos y usa Reenviar enlace.";
  }
  if (text.includes("redirect")) {
    return "Supabase rechazó el enlace de retorno. En Authentication → URL Configuration añade https://basque-wood.vercel.app/auth/callback.";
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

export async function sendEditorInvite(email: string) {
  const env = supabaseEnv();
  const key = serviceKey();
  if (!env || !key) {
    throw new Error("El servidor no puede enviar invitaciones todavía.");
  }

  const redirectTo = `${siteUrl()}/auth/callback`;
  const admin = createClient(env.url, key, {
    auth: { persistSession: false, autoRefreshToken: false, flowType: "implicit" },
  });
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
