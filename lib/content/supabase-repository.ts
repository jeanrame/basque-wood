import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  Atelier,
  Collection,
  ContentRepository,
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
  sort_order: number;
};

type ModelRow = {
  slug: string;
  collection_slug: string;
  name: string;
  summary: string;
  headline: string;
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
  seo_title?: string | null;
  seo_description?: string | null;
  share_image?: string | null;
};

function seoMissing(message: string) {
  const text = message.toLowerCase();
  return text.includes("seo_title") || text.includes("seo_description") || text.includes("share_image");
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
    sortOrder: row.sort_order,
  };
}

function mapModel(row: ModelRow): KitchenModel {
  return {
    slug: row.slug,
    collectionSlug: row.collection_slug,
    name: row.name,
    summary: row.summary,
    headline: row.headline,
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
      const columns = "slug, name, summary, image_url, image_alt, sort_order";
      const withSeo = `slug, name, summary, image_url, image_alt, seo_title, seo_description, sort_order`;
      const first = await db.from("bw_collections").select(withSeo).eq("published", true).order("sort_order");
      const rows = first.error && seoMissing(first.error.message)
        ? await read<CollectionRow[]>(db.from("bw_collections").select(columns).eq("published", true).order("sort_order"), "bw_collections")
        : await read<CollectionRow[]>(Promise.resolve(first), "bw_collections");
      return rows.map(mapCollection);
    },
    async getCollection(slug: string) {
      const columns = "slug, name, summary, image_url, image_alt, sort_order";
      const withSeo = "slug, name, summary, image_url, image_alt, seo_title, seo_description, sort_order";
      let result = await db.from("bw_collections").select(withSeo).eq("published", true).eq("slug", slug).maybeSingle();
      if (result.error && seoMissing(result.error.message)) {
        result = await db.from("bw_collections").select(columns).eq("published", true).eq("slug", slug).maybeSingle();
      }
      if (result.error) fail("bw_collections", result.error.message);
      return result.data ? mapCollection(result.data) : null;
    },
    async listModels(collectionSlug?: string) {
      const columns = "slug, collection_slug, name, summary, headline, image_url, image_alt, sort_order";
      const withSeo = "slug, collection_slug, name, summary, headline, image_url, image_alt, seo_title, seo_description, sort_order";
      const filtered = (selection: string) => {
        let query = db.from("bw_models").select(selection).eq("published", true).order("sort_order");
        if (collectionSlug) query = query.eq("collection_slug", collectionSlug);
        return query;
      };
      const first = await filtered(withSeo);
      if (first.error && !seoMissing(first.error.message)) fail("bw_models", first.error.message);
      const settled = first.error ? await filtered(columns) : first;
      if (settled.error) fail("bw_models", settled.error.message);
      return ((settled.data ?? []) as unknown as ModelRow[]).map(mapModel);
    },
    async listProjects() {
      const columns = "slug, title, summary, image_url, image_alt, location, sort_order";
      const withSeo = "slug, title, summary, image_url, image_alt, seo_title, seo_description, location, sort_order";
      const first = await db.from("bw_projects").select(withSeo).eq("published", true).order("sort_order");
      const rows = first.error && seoMissing(first.error.message)
        ? await read<ProjectRow[]>(db.from("bw_projects").select(columns).eq("published", true).order("sort_order"), "bw_projects")
        : await read<ProjectRow[]>(Promise.resolve(first), "bw_projects");
      return rows.map(
        (row): Project => ({
          slug: row.slug,
          title: row.title,
          summary: row.summary,
          imageUrl: row.image_url,
          imageAlt: row.image_alt ?? "",
          ...seoOf(row),
          location: row.location,
          sortOrder: row.sort_order,
        }),
      );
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
      const first = await db.from("bw_atelier").select(withSeo).eq("id", 1).single();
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
        seoTitle: row.seo_title ?? "",
        seoDescription: row.seo_description ?? "",
        shareImage: row.share_image ?? "",
      } satisfies Atelier;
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
