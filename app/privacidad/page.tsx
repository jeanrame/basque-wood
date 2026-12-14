import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "Privacidad",
  "Cómo Basque Wood guarda los datos de una consulta para responder al proyecto.",
  "/privacidad",
);

export default function PrivacyPage() {
  return (
    <main className="interior">
      <p className="eyebrow">Basque Wood / Privacidad</p>
      <h1>Política de privacidad.</h1>
      <div className="prose">
        <p>
          El formulario de contacto guarda el nombre, el correo, el teléfono y el mensaje que nos
          envías para poder responder a tu consulta. Esos datos los usa BASQUE WOOD &amp; Design
          S.L., en Ansoáin, Navarra.
        </p>
        <p>
          No los usamos para enviar publicidad. Si quieres que borremos una consulta, escribe a{" "}
          <a href="mailto:proyectos@basquewood.eu">proyectos@basquewood.eu</a>.
        </p>
      </div>
    </main>
  );
}
