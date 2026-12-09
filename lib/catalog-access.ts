import "server-only";

export function catalogCredentials() {
  const url = process.env.CATALOG_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const anonKey = process.env.CATALOG_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!url || !anonKey) return null;
  return { url, anonKey };
}

export function catalogAccessConfigured() {
  return catalogCredentials() !== null;
}
