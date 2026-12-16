import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { defaultPhilosophy, mergePhilosophy } from "@/lib/content/philosophy";
import type {
  Atelier,
  Collection,
  ContentRepository,
  FinishRecord,
  GalleryItem,
  KitchenModel,
  LeadInput,
  Project,
} from "@/lib/content/types";

type CollectionRow = {
  slug: string;
  name: string;
  summary: string;
  image_url: string;
  image_alt?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  summary_eu?: string | null;
  seo_title_eu?: string | null;
  seo_description_eu?: string | null;
  sort_order: number;
  finishes_enabled?: boolean | null;
};

type FinishRow = {
  id: string;
  collection_slug: string;
  model_slug: string;
  tipo: string;
  name: string;
  level: string;
  code: string;
  reference: string;
  alto: string;
  ancho: string;
  grosor: string;
  image_url: string;
  sort_order: number;
  published: boolean;
};

type ModelRow = {
  slug: string;
  collection_slug: string;
  name: string;
  summary: string;
  headline: string;
  summary_eu?: string | null;
  headline_eu?: string | null;
  seo_title_eu?: string | null;
  seo_description_eu?: string | null;
  image_url: string;
  image_alt?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  sort_order: number;
};

type ProjectRow = {
  slug: string;
  title: string;
  summary: string;
  image_url: string | null;
  image_alt?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  location: string | null;
  title_eu?: string | null;
  summary_eu?: string | null;
  location_eu?: string | null;
  seo_title_eu?: string | null;
  seo_description_eu?: string | null;
  collection_slugs?: string[] | null;
  sort_order: number;
};

type GalleryRow = {
  slug: string;
  title: string;
  image_url: string;
  image_alt?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  collection_slug: string | null;
  sort_order: number;
};

type AtelierRow = {
  company: string;
  address_line_1: string;
  address_line_2: string;
  phone: string;
  phone_href: string;
  email_europe: string;
  email_latam: string;
  tagline: string;
  tagline_eu?: string | null;
  seo_title_eu?: string | null;
  seo_description_eu?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  share_image?: string | null;
};

function euColumnMissing(message: string) {
  const text = message.toLowerCase();
  return (
    text.includes("_eu") &&
    (text.includes("column") || text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist"))
  );
}

function finishColumnMissing(message: string) {
  const text = message.toLowerCase();
  return (
    text.includes("finishes_enabled") &&
    (text.includes("column") || text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist"))
  );
}

function finishTableMissing(message: string) {
  const text = message.toLowerCase();
  return (
    text.includes("bw_finishes") &&
    (text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist") || text.includes("relation"))
  );
}

function seoMissing(message: string) {
  const text = message.toLowerCase();
  return text.includes("seo_title") || text.includes("seo_description") || text.includes("share_image");
}

function collectionColumnMissing(message: string) {
  const text = message.toLowerCase();
  return (
    text.includes("collection_slugs") &&
    (text.includes("column") || text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist"))
  );
}

function optionalColumnMissing(message: string) {
  return euColumnMissing(message) || seoMissing(message) || collectionColumnMissing(message);
}

function seoOf(row: { seo_title?: string | null; seo_description?: string | null }) {
  return {
    seoTitle: row.seo_title ?? "",
    seoDescription: row.seo_description ?? "",
  };
}

function fail(table: string, detail: string): never {
  throw new Error(
    `Supabase no pudo leer ${table}. Ejecuta supabase/migrations/0001_website.sql en ese proyecto y comprueba que la anon key corresponde a la misma URL. ${detail}`,
  );
}

async function read<T>(
  query: PromiseLike<{ data: T | null; error: { message: string } | null }>,
  table: string,
): Promise<T> {
  const { data, error } = await query;
  if (error) fail(table, error.message);
  if (data === null) fail(table, "La consulta no devolvió datos.");
  return data;
}

function mapCollection(row: CollectionRow): Collection {
  return {
    slug: row.slug,
    name: row.name,
    summary: row.summary,
    imageUrl: row.image_url,
    imageAlt: row.image_alt ?? "",
    ...seoOf(row),
    summaryEu: row.summary_eu ?? "",
    seoTitleEu: row.seo_title_eu ?? "",
    seoDescriptionEu: row.seo_description_eu ?? "",
    sortOrder: row.sort_order,
    finishesEnabled: row.finishes_enabled !== false,
  };
}

function mapFinish(row: FinishRow): FinishRecord {
  return {
    id: row.id,
    collectionSlug: row.collection_slug,
    modelSlug: row.model_slug,
    tipo: row.tipo,
    name: row.name,
    level: row.level,
    code: row.code,
    reference: row.reference,
    alto: row.alto,
    ancho: row.ancho,
    grosor: row.grosor,
    imageUrl: row.image_url,
    sortOrder: row.sort_order,
    published: row.published,
  };
}

function mapModel(row: ModelRow): KitchenModel {
  return {
    slug: row.slug,
    collectionSlug: row.collection_slug,
    name: row.name,
    summary: row.summary,
    headline: row.headline,
    summaryEu: row.summary_eu ?? "",
    headlineEu: row.headline_eu ?? "",
    seoTitleEu: row.seo_title_eu ?? "",
    seoDescriptionEu: row.seo_description_eu ?? "",
    imageUrl: row.image_url,
    imageAlt: row.image_alt ?? "",
    ...seoOf(row),
    sortOrder: row.sort_order,
  };
}

export function createSupabaseRepository(url: string, anonKey: string): ContentRepository {
  const db: SupabaseClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async listCollections() {
      const selections = [
        "slug, name, summary, summary_eu, image_url, image_alt, seo_title, seo_description, seo_title_eu, seo_description_eu, finishes_enabled, sort_order",
        "slug, name, summary, image_url, image_alt, seo_title, seo_description, finishes_enabled, sort_order",
        "slug, name, summary, image_url, image_alt, seo_title, seo_description, sort_order",
        "slug, name, summary, image_url, image_alt, sort_order",
      ];
      let rows: CollectionRow[] | null = null;
      let lastError = "No se pudo leer bw_collections.";
      for (const selection of selections) {
        const result = await db.from("bw_collections").select(selection).eq("published", true).order("sort_order");
        if (!result.error) {
          rows = (result.data ?? []) as unknown as CollectionRow[];
          break;
        }
        lastError = result.error.message;
        if (!finishColumnMissing(lastError) && !seoMissing(lastError) && !euColumnMissing(lastError)) break;
      }
      if (!rows) fail("bw_collections", lastError);
      return rows.map(mapCollection);
    },
    async getCollection(slug: string) {
      const selections = [
        "slug, name, summary, summary_eu, image_url, image_alt, seo_title, seo_description, seo_title_eu, seo_description_eu, finishes_enabled, sort_order",
        "slug, name, summary, image_url, image_alt, seo_title, seo_description, finishes_enabled, sort_order",
        "slug, name, summary, image_url, image_alt, seo_title, seo_description, sort_order",
        "slug, name, summary, image_url, image_alt, sort_order",
      ];
      let row: CollectionRow | null = null;
      let found = false;
      let lastError = "No se pudo leer bw_collections.";
      for (const selection of selections) {
        const result = await db.from("bw_collections").select(selection).eq("published", true).eq("slug", slug).maybeSingle();
        if (!result.error) {
          row = (result.data as unknown as CollectionRow | null) ?? null;
          found = true;
          break;
        }
        lastError = result.error.message;
        if (!finishColumnMissing(lastError) && !seoMissing(lastError) && !euColumnMissing(lastError)) break;
      }
      if (!found) fail("bw_collections", lastError);
      return row ? mapCollection(row) : null;
    },
    async listModels(collectionSlug?: string) {
      const columns = "slug, collection_slug, name, summary, headline, image_url, image_alt, sort_order";
      const withSeo = "slug, collection_slug, name, summary, headline, image_url, image_alt, seo_title, seo_description, sort_order";
      const withEu = `${withSeo}, summary_eu, headline_eu, seo_title_eu, seo_description_eu`;
      const filtered = (selection: string) => {
        let query = db.from("bw_models").select(selection).eq("published", true).order("sort_order");
        if (collectionSlug) query = query.eq("collection_slug", collectionSlug);
        return query;
      };
      let first = await filtered(withEu);
      if (first.error && euColumnMissing(first.error.message)) first = await filtered(withSeo);
      if (first.error && !seoMissing(first.error.message)) fail("bw_models", first.error.message);
      const settled = first.error ? await filtered(columns) : first;
      if (settled.error) fail("bw_models", settled.error.message);
      return ((settled.data ?? []) as unknown as ModelRow[]).map(mapModel);
    },
    async listProjects() {
      const columns = "slug, title, summary, image_url, image_alt, location, sort_order";
      const places = `${columns}, title_eu, summary_eu, location_eu`;
      const withSeo = "slug, title, summary, image_url, image_alt, seo_title, seo_description, location, sort_order";
      const selections = [
        `${withSeo}, title_eu, summary_eu, location_eu, seo_title_eu, seo_description_eu, collection_slugs`,
        `${withSeo}, collection_slugs`,
        `${places}, collection_slugs`,
        places,
        columns,
      ];
      let data: ProjectRow[] | null = null;
      let lastError = "bw_projects";
      for (const selection of selections) {
        const result = await db.from("bw_projects").select(selection).eq("published", true).order("sort_order");
        if (!result.error) {
          data = (result.data ?? []) as unknown as ProjectRow[];
          break;
        }
        lastError = result.error.message;
        if (!optionalColumnMissing(lastError)) break;
      }
      if (!data) fail("bw_projects", lastError);
      return data.map(
        (row): Project => ({
          slug: row.slug,
          title: row.title,
          titleEu: row.title_eu ?? "",
          summary: row.summary,
          summaryEu: row.summary_eu ?? "",
          imageUrl: row.image_url,
          imageAlt: row.image_alt ?? "",
          ...seoOf(row),
          location: row.location,
          locationEu: row.location_eu ?? "",
          seoTitleEu: row.seo_title_eu ?? "",
          seoDescriptionEu: row.seo_description_eu ?? "",
          collectionSlugs: Array.isArray(row.collection_slugs) ? row.collection_slugs : [],
          sortOrder: row.sort_order,
        }),
      );
    },
    async projectsEnabled() {
      const { data, error } = await db.from("bw_atelier").select("projects_enabled").eq("id", 1).maybeSingle();
      if (error || !data) return false;
      return (data as { projects_enabled?: boolean | null }).projects_enabled === true;
    },
    async philosophyEnabled() {
      const { data, error } = await db.from("bw_atelier").select("philosophy_enabled").eq("id", 1).maybeSingle();
      if (error || !data) return true;
      return (data as { philosophy_enabled?: boolean | null }).philosophy_enabled !== false;
    },
    async getPhilosophy() {
      const { data, error } = await db.from("bw_atelier").select("philosophy").eq("id", 1).maybeSingle();
      if (error || !data) return defaultPhilosophy();
      return mergePhilosophy((data as { philosophy?: unknown }).philosophy);
    },
    async listGallery() {
      const columns = "slug, title, image_url, image_alt, collection_slug, sort_order";
      const withSeo = "slug, title, image_url, image_alt, seo_title, seo_description, collection_slug, sort_order";
      const first = await db.from("bw_gallery_items").select(withSeo).eq("published", true).order("sort_order");
      const rows = first.error && seoMissing(first.error.message)
        ? await read<GalleryRow[]>(db.from("bw_gallery_items").select(columns).eq("published", true).order("sort_order"), "bw_gallery_items")
        : await read<GalleryRow[]>(Promise.resolve(first), "bw_gallery_items");
      return rows.map(
        (row): GalleryItem => ({
          slug: row.slug,
          title: row.title,
          imageUrl: row.image_url,
          imageAlt: row.image_alt ?? "",
          ...seoOf(row),
          collectionSlug: row.collection_slug,
          sortOrder: row.sort_order,
        }),
      );
    },
    async getAtelier() {
      const columns = "company, address_line_1, address_line_2, phone, phone_href, email_europe, email_latam, tagline";
      const withSeo = `${columns}, seo_title, seo_description, share_image`;
      const withEu = `${withSeo}, tagline_eu, seo_title_eu, seo_description_eu`;
      let first = await db.from("bw_atelier").select(withEu).eq("id", 1).single();
      if (first.error && euColumnMissing(first.error.message)) {
        first = await db.from("bw_atelier").select(withSeo).eq("id", 1).single();
      }
      const row = first.error && seoMissing(first.error.message)
        ? await read<AtelierRow>(db.from("bw_atelier").select(columns).eq("id", 1).single(), "bw_atelier")
        : await read<AtelierRow>(Promise.resolve(first), "bw_atelier");
      return {
        company: row.company,
        addressLine1: row.address_line_1,
        addressLine2: row.address_line_2,
        phone: row.phone,
        phoneHref: row.phone_href,
        emailEurope: row.email_europe,
        emailLatam: row.email_latam,
        tagline: row.tagline,
        taglineEu: row.tagline_eu ?? "",
        seoTitle: row.seo_title ?? "",
        seoDescription: row.seo_description ?? "",
        seoTitleEu: row.seo_title_eu ?? "",
        seoDescriptionEu: row.seo_description_eu ?? "",
        shareImage: row.share_image ?? "",
      } satisfies Atelier;
    },
    async listFinishes(collectionSlug: string) {
      const { data, error } = await db
        .from("bw_finishes")
        .select("id, collection_slug, model_slug, tipo, name, level, code, reference, alto, ancho, grosor, image_url, sort_order, published")
        .eq("collection_slug", collectionSlug)
        .eq("published", true)
        .order("sort_order");
      if (error) {
        if (finishTableMissing(error.message)) return [];
        fail("bw_finishes", error.message);
      }
      return ((data ?? []) as FinishRow[]).map(mapFinish);
    },
    async createLead(input: LeadInput) {
      const { error } = await db.from("bw_leads").insert({
        name: input.name,
        email: input.email,
        project_type: input.projectType,
        role_detail: input.roleDetail ?? "",
        region: input.region ?? "",
        message: input.message,
      });
      if (error) fail("bw_leads", error.message);
    },
  };
}
