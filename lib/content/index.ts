import "server-only";
import { cache } from "react";
import { createLocalRepository } from "@/lib/content/local-repository";
import { createSupabaseRepository } from "@/lib/content/supabase-repository";
import type { ContentRepository, LeadInput } from "@/lib/content/types";
import { supabaseEnv } from "@/lib/supabase/env";

export function contentSource(): "local" | "supabase" {
  return supabaseEnv() ? "supabase" : "local";
}

function missingWebsiteTables(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes("schema cache") ||
    message.includes("Could not find the table") ||
    message.includes("image_alt")
  );
}

let warnedAboutTables = false;

function withLocalFallback(remote: ContentRepository, local: ContentRepository): ContentRepository {
  async function read<T>(load: (repository: ContentRepository) => Promise<T>) {
    try {
      return await load(remote);
    } catch (error) {
      if (!missingWebsiteTables(error)) throw error;
      if (!warnedAboutTables) {
        warnedAboutTables = true;
        console.warn(
          "Las tablas bw_ no están en Supabase. El sitio usa el contenido local hasta que se ejecuten las migraciones.",
        );
      }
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
    projectsEnabled: () => read((repository) => repository.projectsEnabled()),
    philosophyEnabled: () => read((repository) => repository.philosophyEnabled()),
    getPhilosophy: () => read((repository) => repository.getPhilosophy()),
    listFinishes: (collectionSlug) => read((repository) => repository.listFinishes(collectionSlug)),
    async createLead(input) {
      try {
        await remote.createLead(input);
      } catch (error) {
        if (!missingWebsiteTables(error)) throw error;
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
export const projectsEnabled = cache(() => getRepository().projectsEnabled());
export const philosophyEnabled = cache(() => getRepository().philosophyEnabled());
export const getPhilosophy = cache(() => getRepository().getPhilosophy());
export const listFinishes = cache((collectionSlug: string) => getRepository().listFinishes(collectionSlug));

export async function createLead(input: LeadInput) {
  await getRepository().createLead(input);
}
