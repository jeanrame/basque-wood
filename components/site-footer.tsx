import { SiteFooterView } from "@/components/site-footer-view";
import { getAtelier, projectsEnabled } from "@/lib/content";

export async function SiteFooter({ projects }: { projects?: boolean }) {
  const [atelier, enabled] = await Promise.all([
    getAtelier(),
    projects === undefined ? projectsEnabled() : Promise.resolve(projects),
  ]);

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
      projects={enabled}
    />
  );
}
