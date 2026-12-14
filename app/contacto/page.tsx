import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/app/contacto/contact-form";
import { getAtelier } from "@/lib/content";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta(
  "Contacto",
  "Cuéntanos tu idea o envíanos los planos de tu espacio. Atelier de Basque Wood en Ansoáin, Navarra.",
  "/contacto",
);

export default async function ContactPage() {
  const atelier = await getAtelier();

  return (
    <main>
      <section className="interior tight contact-intro">
        <p className="eyebrow">Basque Wood / Contacto</p>
        <h1>
          Todo empieza
          <br />
          con una
          <br />
          conversación.
        </h1>
        <p className="lede wide">
          Cuéntanos tu idea o envíanos los planos de tu espacio. Te asesoramos en el diseño y
          fabricación de tu cocina a medida.
        </p>
      </section>
      <section className="contact-sheet">
        <div>
          <p className="eyebrow">01 / Proyectos y profesionales</p>
          <h2>Hablemos de tu proyecto.</h2>
          <p className="sheet-intro">
            Atención personalizada para particulares, estudios de arquitectura e interiorismo.
          </p>
          <ContactForm />
        </div>
        <aside className="atelier-card atelier-card-solid">
          <p className="eyebrow">02 / Atelier y fábrica</p>
          <h2>Contacto</h2>
          <p className="company">{atelier.company}</p>
          <p className="address">
            {atelier.addressLine1}
            <br />
            {atelier.addressLine2}
          </p>
          <div className="footer-block">
            <p className="footer-label">Europa</p>
            <div className="contact-lines">
              <a href={atelier.phoneHref}>{atelier.phone}</a>
              <a href={`mailto:${atelier.emailEurope}`}>{atelier.emailEurope}</a>
            </div>
          </div>
          <div className="footer-block">
            <p className="footer-label">América/Latam</p>
            <div className="contact-lines">
              <a href={`mailto:${atelier.emailLatam}`}>{atelier.emailLatam}</a>
            </div>
          </div>
          <p className="sheet-note">
            Un espacio para conversar sobre materiales, ideas y nuevas formas de habitar la cocina.
          </p>
        </aside>
      </section>
      <section className="distributor-band">
        <p className="eyebrow">02 / Área de distribuidor</p>
        <h2>Área de distribuidores</h2>
        <p>
          Accede a tu cuenta para consultar información y herramientas exclusivas para
          distribuidores Basque Wood.
        </p>
        <Link className="button button-dark" href="/catalogo">
          Acceder →
        </Link>
      </section>
    </main>
  );
}
