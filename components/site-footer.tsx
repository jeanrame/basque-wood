import Image from "next/image";
import Link from "next/link";
import { getAtelier } from "@/lib/content";
import { navigation } from "@/lib/navigation";

const mailSubject = "Consulta%20BASQUE%20WOOD";

export async function SiteFooter() {
  const atelier = await getAtelier();

  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Image src="/images/mark.png" alt="Símbolo de Basque Wood" width={151} height={61} className="mark" />
        <Link href="/" aria-label="Basque Wood, inicio">
          <Image
            src="/images/wordmark.svg"
            alt="Basque Wood"
            width={300}
            height={31}
            className="wordmark"
          />
        </Link>
        <p>{atelier.tagline}</p>
      </div>
      <div>
        <p className="footer-label">EXPLORAR</p>
        <div className="footer-links">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          <Link href="/catalogo">Distribuidores</Link>
          <Link href="/admin">Edición</Link>
        </div>
      </div>
      <div>
        <div className="footer-block">
          <p className="footer-label">ATELIER</p>
          <p className="company">{atelier.company}</p>
          <p className="address">
            {atelier.addressLine1}
            <br />
            {atelier.addressLine2}
          </p>
        </div>
        <div className="footer-block">
          <p className="footer-label">EUROPA</p>
          <div className="contact-lines">
            <a href={atelier.phoneHref}>{atelier.phone}</a>
            <a href={`mailto:${atelier.emailEurope}?subject=${mailSubject}`}>{atelier.emailEurope}</a>
          </div>
        </div>
        <div className="footer-block">
          <p className="footer-label">AMÉRICA/LATAM</p>
          <div className="contact-lines">
            <a href={`mailto:${atelier.emailLatam}?subject=${mailSubject}`}>{atelier.emailLatam}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
