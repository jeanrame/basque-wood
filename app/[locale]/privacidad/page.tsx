import { copy } from "@/lib/i18n/copy";
import { getLocale } from "@/lib/locale";
import { pageMeta } from "@/lib/site";

export async function generateMetadata() {
  const locale = await getLocale();
  const text = copy(locale);
  return pageMeta(text.privacy.title, text.privacy.description, "/privacidad", undefined, locale);
}

export default async function PrivacyPage() {
  const text = copy(await getLocale()).privacy;

  return (
    <main className="interior">
      <p className="eyebrow">{text.eyebrow}</p>
      <h1>{text.heading}</h1>
      <div className="prose">
        <p>{text.p1}</p>
        <p>
          {text.p2} <a href="mailto:proyectos@basquewood.eu">proyectos@basquewood.eu</a>.
        </p>
      </div>
    </main>
  );
}
