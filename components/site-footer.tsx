import { SiteFooterView } from "@/components/site-footer-view";
import { getAtelier } from "@/lib/content";

export async function SiteFooter() {
  const atelier = await getAtelier();

  return (
    <SiteFooterView
      tagline={atelier.tagline}
      taglineEu={atelier.taglineEu ?? ""}
      company={atelier.company}
      addressLine1={atelier.addressLine1}
      addressLine2={atelier.addressLine2}
      phone={atelier.phone}
      phoneHref={atelier.phoneHref}
      emailEurope={atelier.emailEurope}
      emailLatam={atelier.emailLatam}
    />
  );
}
