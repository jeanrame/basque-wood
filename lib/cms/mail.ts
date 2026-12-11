import "server-only";

function resendKey() {
  const value = process.env.RESEND_API_KEY?.trim() ?? "";
  if (!value || value === "[SENSITIVE]") return "";
  return value;
}

export function inviteFromAddress() {
  const value = process.env.INVITE_FROM_EMAIL?.trim() ?? "";
  if (!value || value === "[SENSITIVE]") return "";
  return value;
}

export function inviteMailReady() {
  return Boolean(resendKey() && inviteFromAddress());
}

function mailError(message: string) {
  const text = message.toLowerCase();
  if (text.includes("domain") && (text.includes("verif") || text.includes("not found"))) {
    return "Resend todavía no tiene verificado el dominio del remitente. En Resend verifica basquewood.eu y espera a que el DNS quede activo.";
  }
  if (text.includes("rate")) {
    return "Se enviaron demasiados correos seguidos. Espera un momento y usa Reenviar enlace.";
  }
  return `No se pudo entregar la invitación. ${message}`;
}

export async function sendAccessEmail(to: string, link: string) {
  const key = resendKey();
  const from = inviteFromAddress();
  if (!key || !from) {
    throw new Error(
      "Supabase no entrega estas invitaciones. Falta RESEND_API_KEY e INVITE_FROM_EMAIL en el servidor. Mientras tanto, usa Copiar enlace.",
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "Tu acceso al CMS de Basque Wood",
      text: [
        "Tienes acceso al CMS de Basque Wood.",
        "Abre este enlace y elige tu contraseña:",
        link,
        "El enlace caduca pronto. Si no funciona, pide que te lo reenvíen.",
      ].join("\n\n"),
    }),
  });

  if (response.ok) return;
  const body = (await response.json().catch(() => null)) as { message?: string } | null;
  throw new Error(mailError(body?.message || `Resend respondió ${response.status}.`));
}
