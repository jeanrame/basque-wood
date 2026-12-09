import "server-only";
import { createClient } from "@supabase/supabase-js";
import { readLocalStore } from "@/lib/content/local-store";
import type { ModelImage } from "@/lib/content/types";
import { supabaseEnv } from "@/lib/supabase/env";

function byOrder(images: ModelImage[]) {
  return [...images].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function listModelImages(modelSlug: string): Promise<ModelImage[]> {
  const env = supabaseEnv();
  if (!env) {
    const store = await readLocalStore();
    return byOrder(store.modelImages.filter((image) => image.modelSlug === modelSlug));
  }

  const db = createClient(env.url, env.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await db
    .from("bw_model_images")
    .select("model_slug, image_url, image_alt, sort_order")
    .eq("model_slug", modelSlug)
    .order("sort_order");

  if (error) {
    if (
      error.message.includes("schema cache") ||
      error.message.includes("Could not find the table") ||
      error.message.includes("bw_model_images")
    ) {
      return [];
    }
    throw new Error(error.message);
  }

  return (data ?? []).map(
    (row): ModelImage => ({
      modelSlug: row.model_slug,
      imageUrl: row.image_url,
      imageAlt: row.image_alt ?? "",
      sortOrder: row.sort_order,
    }),
  );
}
