import type { MetadataRoute } from "next";
import { listCollections, listModels } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [collections, models] = await Promise.all([listCollections(), listModels()]);
  const now = new Date();
  const pages = ["", "/filosofia", "/colecciones", "/archivo", "/contacto"];

  return [
    ...pages.map((path) => ({
      url: `${siteUrl()}${path}`,
      lastModified: now,
      changeFrequency: path === "" ? "weekly" as const : "monthly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...collections.map((collection) => ({
      url: `${siteUrl()}/colecciones/${collection.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...models.map((model) => ({
      url: `${siteUrl()}/colecciones/${model.collectionSlug}/${model.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
