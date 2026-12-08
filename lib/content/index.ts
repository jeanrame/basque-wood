import "server-only";
import { cache } from "react";
import { createLocalRepository } from "@/lib/content/local-repository";
import { createSupabaseRepository } from "@/lib/content/supabase-repository";
import type { ContentRepository, LeadInput } from "@/lib/content/types";

function supabaseEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function contentSource(): "local" | "supabase" {
  return supabaseEnv() && !websiteTablesMissing ? "supabase" : "local";
}

let websiteTablesMissing = false;

function missingWebsiteTables(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return message.includes("schema cache") || message.includes("Could not find the table");
}

function withLocalFallback(remote: ContentRepository, local: ContentRepository): ContentRepository {
  async function read<T>(load: (repository: ContentRepository) => Promise<T>) {
    if (websiteTablesMissing) return load(local);
    try {
      return await load(remote);
    } catch (error) {
      if (!missingWebsiteTables(error)) throw error;
      websiteTablesMissing = true;
      console.warn(
        "Las tablas bw_ no están en Supabase. El sitio usa el contenido local hasta que se ejecute supabase/migrations/0001_website.sql.",
      );
      return load(local);
    }
  }

  return {
    listCollections: () => read((repository) => repository.listCollections()),
    getCollection: (slug) => read((repository) => repository.getCollection(slug)),
    listModels: (collectionSlug) => read((repository) => repository.listModels(collectionSlug)),
    listProjects: () => read((repository) => repository.listProjects()),
    listGallery: () => read((repository) => repository.listGallery()),
    getAtelier: () => read((repository) => repository.getAtelier()),
    async createLead(input) {
      if (websiteTablesMissing) {
        throw new Error(
          "El mensaje no se pudo guardar. Las tablas del sitio todavía no están en Supabase.",
        );
      }
      try {
        await remote.createLead(input);
      } catch (error) {
        if (!missingWebsiteTables(error)) throw error;
        websiteTablesMissing = true;
        throw new Error(
          "El mensaje no se pudo guardar. Las tablas del sitio todavía no están en Supabase.",
        );
      }
    },
  };
}

const getRepository = cache((): ContentRepository => {
  const local = createLocalRepository();
  const env = supabaseEnv();
  if (!env) return local;
  return withLocalFallback(createSupabaseRepository(env.url, env.anonKey), local);
});

export const listCollections = cache(() => getRepository().listCollections());
export const getCollection = cache((slug: string) => getRepository().getCollection(slug));
export const listModels = cache((collectionSlug?: string) =>
  getRepository().listModels(collectionSlug),
);
export const listProjects = cache(() => getRepository().listProjects());
export const listGallery = cache(() => getRepository().listGallery());
export const getAtelier = cache(() => getRepository().getAtelier());

export async function createLead(input: LeadInput) {
  await getRepository().createLead(input);
}
