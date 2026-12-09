import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnv } from "@/lib/supabase/env";

export const websiteDatabaseReady = cache(async () => {
  const env = supabaseEnv();
  if (!env) return false;
  const db = createClient(env.url, env.anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await db.from("bw_collections").select("slug").limit(1);
  return !error;
});
