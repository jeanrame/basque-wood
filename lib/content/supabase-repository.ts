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
  sort_order: number;
};

type ProjectRow = {
  slug: string;
  title: string;
  summary: string;
  image_url: string | null;
  image_alt?: string | null;
  location: string | null;
  sort_order: number;
};

type GalleryRow = {
  slug: string;
  title: string;
  image_url: string;
  image_alt?: string | null;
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
};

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
    sortOrder: row.sort_order,
  };
}

export function createSupabaseRepository(url: string, anonKey: string): ContentRepository {
  const db: SupabaseClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  return {
    async listCollections() {
      const rows = await read<CollectionRow[]>(
        db
          .from("bw_collections")
          .select("slug, name, summary, image_url, image_alt, sort_order")
          .eq("published", true)
          .order("sort_order"),
        "bw_collections",
      );
      return rows.map(mapCollection);
    },
    async getCollection(slug: string) {
      const { data, error } = await db
        .from("bw_collections")
        .select("slug, name, summary, image_url, image_alt, sort_order")
        .eq("published", true)
        .eq("slug", slug)
        .maybeSingle();
      if (error) fail("bw_collections", error.message);
      return data ? mapCollection(data) : null;
    },
    async listModels(collectionSlug?: string) {
      let query = db
        .from("bw_models")
        .select("slug, collection_slug, name, summary, headline, image_url, image_alt, sort_order")
        .eq("published", true)
        .order("sort_order");
      if (collectionSlug) query = query.eq("collection_slug", collectionSlug);
      const rows = await read<ModelRow[]>(query, "bw_models");
      return rows.map(mapModel);
    },
    async listProjects() {
      const rows = await read<ProjectRow[]>(
        db
          .from("bw_projects")
          .select("slug, title, summary, image_url, image_alt, location, sort_order")
          .eq("published", true)
          .order("sort_order"),
        "bw_projects",
      );
      return rows.map(
        (row): Project => ({
          slug: row.slug,
          title: row.title,
          summary: row.summary,
          imageUrl: row.image_url,
          imageAlt: row.image_alt ?? "",
          location: row.location,
          sortOrder: row.sort_order,
        }),
      );
    },
    async listGallery() {
      const rows = await read<GalleryRow[]>(
        db
          .from("bw_gallery_items")
          .select("slug, title, image_url, image_alt, collection_slug, sort_order")
          .eq("published", true)
          .order("sort_order"),
        "bw_gallery_items",
      );
      return rows.map(
        (row): GalleryItem => ({
          slug: row.slug,
          title: row.title,
          imageUrl: row.image_url,
          imageAlt: row.image_alt ?? "",
          collectionSlug: row.collection_slug,
          sortOrder: row.sort_order,
        }),
      );
    },
    async getAtelier() {
      const row = await read<AtelierRow>(
        db
          .from("bw_atelier")
          .select(
            "company, address_line_1, address_line_2, phone, phone_href, email_europe, email_latam, tagline",
          )
          .eq("id", 1)
          .single(),
        "bw_atelier",
      );
      return {
        company: row.company,
        addressLine1: row.address_line_1,
        addressLine2: row.address_line_2,
        phone: row.phone,
        phoneHref: row.phone_href,
        emailEurope: row.email_europe,
        emailLatam: row.email_latam,
        tagline: row.tagline,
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
