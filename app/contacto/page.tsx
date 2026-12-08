import type { Metadata } from "next";
import { ContactForm } from "@/app/contacto/contact-form";
import { getAtelier } from "@/lib/content";

export const metadata: Metadata = { title: "Contacto" };

export default async function ContactPage() {
  const atelier = await getAtelier();

  return (
    <main className="interior">
      <p className="eyebrow">Basque Wood / Contacto</p>
      <h1>Todo empieza con una conversación.</h1>
      <div className="contact-layout">
        <ContactForm />
        <aside className="atelier-card">
          <p className="eyebrow">02 / Atelier</p>
          <h2>Ven a conocernos.</h2>
          <p className="company">{atelier.company}</p>
          <p className="address">
            {atelier.addressLine1}
            <br />
            {atelier.addressLine2}
          </p>
          <div className="contact-lines" style={{ marginTop: 24 }}>
            <a href={atelier.phoneHref}>{atelier.phone}</a>
            <a href={`mailto:${atelier.emailEurope}`}>{atelier.emailEurope}</a>
          </div>
        </aside>
      </div>
    </main>
  );
}
