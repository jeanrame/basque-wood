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
  return supabaseEnv() ? "supabase" : "local";
}

const getRepository = cache((): ContentRepository => {
  const env = supabaseEnv();
  if (!env) return createLocalRepository();
  return createSupabaseRepository(env.url, env.anonKey);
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
