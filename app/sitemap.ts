import type { MetadataRoute } from "next";
import { listCollections, listModels, philosophyEnabled, projectsEnabled } from "@/lib/content";
import { withLocale } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, models, projects, philosophy] = await Promise.all([
    listCollections(),
    listModels(),
    projectsEnabled().catch(() => false),
    philosophyEnabled().catch(() => true),
  ]);
  const now = new Date();
  const pages = [
    "",
    ...(philosophy ? ["/filosofia"] : []),
    "/colecciones",
    ...(projects ? ["/archivo"] : []),
    "/contacto",
  ];

  const paths = [
    ...pages,
    ...collections.map((collection) => `/colecciones/${collection.slug}`),
    ...models.map((model) => `/colecciones/${model.collectionSlug}/${model.slug}`),
  ];

  return paths.flatMap((path) => {
    const spanish = `${siteUrl()}${path || "/"}`;
    const basque = `${siteUrl()}${withLocale("eu", path || "/")}`;
    const languages = { es: spanish, eu: basque };
    return [
      {
        url: spanish,
        lastModified: now,
        changeFrequency: path === "" ? "weekly" as const : "monthly" as const,
        priority: path === "" ? 1 : 0.7,
        alternates: { languages },
      },
      {
        url: basque,
        lastModified: now,
        changeFrequency: path === "" ? "weekly" as const : "monthly" as const,
        priority: path === "" ? 0.9 : 0.6,
        alternates: { languages },
      },
    ];
  });
}
