import "server-only";
import { readLocalLeads, readLocalStore, updateLocalLeadStatus, writeLocalStore } from "@/lib/content/local-store";
import { defaultPhilosophy, mergePhilosophy, type PhilosophyPage } from "@/lib/content/philosophy";
import type {
  Atelier,
  Collection,
  FinishRecord,
  GalleryItem,
  EditorAccount,
  KitchenModel,
  LeadRecord,
  LeadStatus,
  ModelImage,
  Project,
  SortableKind,
} from "@/lib/content/types";
import { revokeEditorAuth, sendEditorInvite } from "@/lib/cms/invite";
import { requireAdmin, requireEditor, requireWriter } from "@/lib/cms/session";
import { isEditorRole, type EditorRole } from "@/lib/cms/roles";

export type { SortableKind };
import { createSupabaseServerClient } from "@/lib/supabase/server";

function byOrder<T extends { sortOrder: number }>(items: T[]) {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
}

function missingEuColumn(message: string) {
  const text = message.toLowerCase();
  return (
    text.includes("_eu") &&
    (text.includes("column") || text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist"))
  );
}

const euMigration = "Para guardar el euskera, ejecuta supabase/migrations/0008_locale_eu.sql en Supabase.";

function filledEu(row: Record<string, unknown>) {
  return Object.entries(row).some(([key, value]) => key.endsWith("_eu") && String(value ?? "").trim());
}

function missingFinishColumn(message: string) {
  const text = message.toLowerCase();
  return (
    text.includes("finishes_enabled") &&
    (text.includes("column") || text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist"))
  );
}

function missingFinishTable(message: string) {
  const text = message.toLowerCase();
  return (
    text.includes("bw_finishes") &&
    (text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist") || text.includes("relation"))
  );
}

function missingCollectionColumn(message: string) {
  const text = message.toLowerCase();
  return (
    text.includes("collection_slugs") &&
    (text.includes("column") || text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist"))
  );
}

function missingPhilosophyColumn(message: string) {
  const text = message.toLowerCase();
  return (
    (text.includes("philosophy_enabled") || text.includes("philosophy")) &&
    (text.includes("column") || text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist"))
  );
}

function missingProjectsFlag(message: string) {
  const text = message.toLowerCase();
  return (
    text.includes("projects_enabled") &&
    (text.includes("column") || text.includes("schema cache") || text.includes("could not find") || text.includes("does not exist"))
  );
}

function missingSeoColumn(message: string) {
  const text = message.toLowerCase();
  return (
    (text.includes("seo_title") || text.includes("seo_description") || text.includes("share_image")) &&
    (text.includes("column") ||
      text.includes("schema cache") ||
      text.includes("could not find") ||
      text.includes("does not exist"))
  );
}

function seoFields(row: object) {
  const record = row as {
    seo_title?: string | null;
    seo_description?: string | null;
    seo_title_eu?: string | null;
    seo_description_eu?: string | null;
  };
  return {
    seoTitle: record.seo_title ?? "",
    seoDescription: record.seo_description ?? "",
    seoTitleEu: record.seo_title_eu ?? "",
    seoDescriptionEu: record.seo_description_eu ?? "",
  };
}

async function rowsOrLegacy<T>(
  full: PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
  legacy: () => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
) {
  const first = await full;
  if (!first.error) return first.data ?? [];
  if (!missingSeoColumn(first.error.message)) throw new Error(humanize(first.error.message));
  const second = await legacy();
  if (second.error) throw new Error(humanize(second.error.message));
  return second.data ?? [];
}

async function upsertContent(
  db: Awaited<ReturnType<typeof editorDb>>,
  table: "bw_collections" | "bw_models" | "bw_projects" | "bw_gallery_items",
  row: Record<string, unknown>,
) {
  if (!db) return;
  let payload = { ...row };
  let droppedEu = false;
  let droppedFinish = false;
  let droppedSeo = false;
  let droppedCollections = false;
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const { error } = await db.from(table).upsert(payload);
    if (!error) {
      if (droppedEu && filledEu(row)) throw new Error(euMigration);
      if (droppedFinish && row.finishes_enabled === false) {
        throw new Error("La familia se guardó. Para ocultar los acabados, ejecuta supabase/migrations/0007_finishes.sql en Supabase.");
      }
      if (droppedSeo && (String(row.seo_title ?? "").trim() || String(row.seo_description ?? "").trim())) {
        throw new Error("El contenido se guardó. Para el título SEO, ejecuta supabase/migrations/0006_seo.sql.");
      }
      if (droppedCollections && Array.isArray(row.collection_slugs) && row.collection_slugs.length > 0) {
        throw new Error("El proyecto se guardó. Para las familias, ejecuta supabase/migrations/0009_projects_section.sql en Supabase.");
      }
      return;
    }
    if (!droppedEu && missingEuColumn(error.message)) {
      droppedEu = true;
      payload = Object.fromEntries(Object.entries(payload).filter(([key]) => !key.endsWith("_eu")));
      continue;
    }
    if (!droppedFinish && missingFinishColumn(error.message)) {
      droppedFinish = true;
      delete payload.finishes_enabled;
      continue;
    }
    if (!droppedSeo && missingSeoColumn(error.message)) {
      droppedSeo = true;
      delete payload.seo_title;
      delete payload.seo_description;
      continue;
    }
    if (!droppedCollections && missingCollectionColumn(error.message)) {
      droppedCollections = true;
      delete payload.collection_slugs;
      continue;
    }
    throw new Error(humanize(error.message));
  }
  throw new Error(humanize("No se pudo guardar."));
}

function humanize(message: string) {
  if (message.includes("row-level security") || message.includes("permission denied")) {
    return "Supabase rechazó el cambio. El correo tiene que estar en la tabla bw_editors.";
  }
  if (missingRoleColumn(message)) {
    return "Faltan los roles en Supabase. Ejecuta supabase/migrations/0005_editor_roles.sql. Las tablas anteriores ya están.";
  }
  if (message.includes("Could not find the table") || (message.includes("relation") && message.includes("does not exist") && !message.includes("column"))) {
    return "Las tablas del sitio no están en Supabase. Ejecuta las migraciones 0001, 0002, 0003 y 0004.";
  }
  if (message.includes("bw_model_images") || message.includes("Bucket not found")) {
    return "Falta la galería o el bucket de fotos. Ejecuta supabase/migrations/0004_storage_and_editors.sql.";
  }
  if (missingFinishTable(message) || missingFinishColumn(message)) {
    return "Falta la tabla de acabados. Ejecuta supabase/migrations/0007_finishes.sql en Supabase.";
  }
  if (missingEuColumn(message)) return euMigration;
  if (missingCollectionColumn(message) || missingProjectsFlag(message)) {
    return "Falta el ajuste de Proyectos. Ejecuta supabase/migrations/0009_projects_section.sql en Supabase.";
  }
  if (missingPhilosophyColumn(message)) {
    return "Para editar Filosofía, ejecuta supabase/migrations/0010_philosophy.sql en Supabase.";
  }
  return `No se pudo guardar. ${message}`;
}

async function editorDb() {
  const session = await requireEditor();
  if (session.mode === "local") return null;
  return createSupabaseServerClient();
}

export async function editorCollections() {
  const db = await editorDb();
  if (!db) return byOrder((await readLocalStore()).collections);
  const selections = [
    "slug, name, summary, summary_eu, image_url, image_alt, seo_title, seo_description, seo_title_eu, seo_description_eu, finishes_enabled, sort_order, published",
    "slug, name, summary, image_url, image_alt, seo_title, seo_description, finishes_enabled, sort_order, published",
    "slug, name, summary, image_url, image_alt, seo_title, seo_description, sort_order, published",
    "slug, name, summary, image_url, image_alt, sort_order, published",
  ];
  let data: Array<{
    slug: string;
    name: string;
    summary: string;
    summary_eu?: string | null;
    image_url: string;
    image_alt?: string | null;
    seo_title?: string | null;
    seo_description?: string | null;
    finishes_enabled?: boolean | null;
    sort_order: number;
    published: boolean;
  }> | null = null;
  let lastError = "No se pudo leer las familias.";
  for (const selection of selections) {
    const result = await db.from("bw_collections").select(selection).order("sort_order");
    if (!result.error) {
      data = result.data as NonNullable<typeof data>;
      break;
    }
    lastError = result.error.message;
    if (!missingFinishColumn(lastError) && !missingSeoColumn(lastError) && !missingEuColumn(lastError)) break;
  }
  if (!data) throw new Error(humanize(lastError));
  return data.map(
    (row): Collection => ({
      slug: row.slug,
      name: row.name,
      summary: row.summary,
      summaryEu: row.summary_eu ?? "",
      imageUrl: row.image_url,
      imageAlt: row.image_alt ?? "",
      ...seoFields(row),
      sortOrder: row.sort_order,
      published: row.published,
      finishesEnabled: (row as { finishes_enabled?: boolean | null }).finishes_enabled !== false,
    }),
  );
}

export async function editorModels() {
  const db = await editorDb();
  if (!db) return byOrder((await readLocalStore()).models);
  const selections = [
    "slug, collection_slug, name, summary, summary_eu, headline, headline_eu, image_url, image_alt, seo_title, seo_description, seo_title_eu, seo_description_eu, sort_order, published",
    "slug, collection_slug, name, summary, headline, image_url, image_alt, seo_title, seo_description, sort_order, published",
    "slug, collection_slug, name, summary, headline, image_url, image_alt, sort_order, published",
  ];
  let data: Array<Record<string, unknown>> | null = null;
  let lastError = "No se pudo leer los modelos.";
  for (const selection of selections) {
    const result = await db.from("bw_models").select(selection).order("sort_order");
    if (!result.error) {
      data = (result.data ?? []) as unknown as Array<Record<string, unknown>>;
      break;
    }
    lastError = result.error.message;
    if (!missingSeoColumn(lastError) && !missingEuColumn(lastError)) break;
  }
  if (!data) throw new Error(humanize(lastError));
  return data.map((row): KitchenModel => {
    const item = row as unknown as {
      slug: string;
      collection_slug: string;
      name: string;
      summary: string;
      summary_eu?: string | null;
      headline: string;
      headline_eu?: string | null;
      image_url: string;
      image_alt?: string | null;
      sort_order: number;
      published: boolean;
    };
    return {
      slug: item.slug,
      collectionSlug: item.collection_slug,
      name: item.name,
      summary: item.summary,
      summaryEu: item.summary_eu ?? "",
      headline: item.headline,
      headlineEu: item.headline_eu ?? "",
      imageUrl: item.image_url,
      imageAlt: item.image_alt ?? "",
      ...seoFields(item),
      sortOrder: item.sort_order,
      published: item.published,
    };
  });
}

export async function editorProjects() {
  const db = await editorDb();
  if (!db) return byOrder((await readLocalStore()).projects);
  const selections = [
    "slug, title, title_eu, summary, summary_eu, image_url, image_alt, seo_title, seo_description, seo_title_eu, seo_description_eu, location, location_eu, collection_slugs, sort_order, published",
    "slug, title, summary, image_url, image_alt, seo_title, seo_description, location, collection_slugs, sort_order, published",
    "slug, title, title_eu, summary, summary_eu, image_url, image_alt, location, location_eu, collection_slugs, sort_order, published",
    "slug, title, summary, image_url, image_alt, location, collection_slugs, sort_order, published",
    "slug, title, summary, image_url, image_alt, location, sort_order, published",
  ];
  let data: Array<Record<string, unknown>> | null = null;
  let lastError = "No se pudo leer los proyectos.";
  for (const selection of selections) {
    const result = await db.from("bw_projects").select(selection).order("sort_order");
    if (!result.error) {
      data = (result.data ?? []) as unknown as Array<Record<string, unknown>>;
      break;
    }
    lastError = result.error.message;
    if (!missingSeoColumn(lastError) && !missingEuColumn(lastError) && !missingCollectionColumn(lastError)) break;
  }
  if (!data) throw new Error(humanize(lastError));
  return data.map((row): Project => {
    const item = row as unknown as {
      slug: string;
      title: string;
      title_eu?: string | null;
      summary: string;
      summary_eu?: string | null;
      image_url: string | null;
      image_alt?: string | null;
      location: string | null;
      location_eu?: string | null;
      collection_slugs?: string[] | null;
      sort_order: number;
      published: boolean;
    };
    return {
      slug: item.slug,
      title: item.title,
      titleEu: item.title_eu ?? "",
      summary: item.summary,
      summaryEu: item.summary_eu ?? "",
      imageUrl: item.image_url,
      imageAlt: item.image_alt ?? "",
      ...seoFields(item),
      location: item.location,
      locationEu: item.location_eu ?? "",
      collectionSlugs: Array.isArray(item.collection_slugs) ? item.collection_slugs : [],
      sortOrder: item.sort_order,
      published: item.published,
    };
  });
}

export async function editorGallery() {
  const db = await editorDb();
  if (!db) return byOrder((await readLocalStore()).gallery);
  const data = await rowsOrLegacy(
    db.from("bw_gallery_items").select("slug, title, image_url, image_alt, seo_title, seo_description, collection_slug, sort_order, published").order("sort_order"),
    () => db.from("bw_gallery_items").select("slug, title, image_url, image_alt, collection_slug, sort_order, published").order("sort_order"),
  );
  return data.map(
    (row): GalleryItem => ({
      slug: row.slug,
      title: row.title,
      imageUrl: row.image_url,
      imageAlt: row.image_alt ?? "",
      ...seoFields(row),
      collectionSlug: row.collection_slug,
      sortOrder: row.sort_order,
      published: row.published,
    }),
  );
}

export async function editorAtelier() {
  const db = await editorDb();
  if (!db) return (await readLocalStore()).atelier;
  const { data, error } = await db
    .from("bw_atelier")
    .select("company, address_line_1, address_line_2, phone, phone_href, email_europe, email_latam, tagline, tagline_eu")
    .eq("id", 1)
    .single();
  if (error && missingEuColumn(error.message)) {
    const basic = await db
      .from("bw_atelier")
      .select("company, address_line_1, address_line_2, phone, phone_href, email_europe, email_latam, tagline")
      .eq("id", 1)
      .single();
    if (basic.error) throw new Error(humanize(basic.error.message));
    return {
      company: basic.data.company,
      addressLine1: basic.data.address_line_1,
      addressLine2: basic.data.address_line_2,
      phone: basic.data.phone,
      phoneHref: basic.data.phone_href,
      emailEurope: basic.data.email_europe,
      emailLatam: basic.data.email_latam,
      tagline: basic.data.tagline,
      taglineEu: "",
    } satisfies Atelier;
  }
  if (error) throw new Error(humanize(error.message));
  const row = data as typeof data & { tagline_eu?: string | null };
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
  } satisfies Atelier;
}

const statuses = new Set<LeadStatus>(["new", "contacted", "qualified", "closed"]);

function asStatus(value: unknown): LeadStatus {
  return typeof value === "string" && statuses.has(value as LeadStatus) ? (value as LeadStatus) : "new";
}

export async function editorLeads(): Promise<LeadRecord[]> {
  const db = await editorDb();
  if (!db) return readLocalLeads();
  const withStatus = await db
    .from("bw_leads")
    .select("id, name, email, project_type, role_detail, region, message, created_at, status")
    .order("created_at", { ascending: false });
  const result = withStatus.error?.message.includes("status")
    ? await db
        .from("bw_leads")
        .select("id, name, email, project_type, message, created_at")
        .order("created_at", { ascending: false })
    : withStatus;
  if (result.error) throw new Error(humanize(result.error.message));
  return (result.data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    projectType: row.project_type ?? "",
    roleDetail: (row as { role_detail?: string | null }).role_detail ?? "",
    region: (row as { region?: string | null }).region ?? "",
    message: row.message,
    createdAt: row.created_at,
    status: asStatus("status" in row ? row.status : "new"),
  }));
}

export async function setLeadStatus(id: string, status: LeadStatus) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    await updateLocalLeadStatus(id, status);
    return;
  }
  const { error } = await db.from("bw_leads").update({ status }).eq("id", id);
  if (error) throw new Error(humanize(error.message));
}

export async function saveCollection(record: Collection) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    const index = store.collections.findIndex((item) => item.slug === record.slug);
    if (index >= 0) store.collections[index] = record;
    else store.collections.push(record);
    await writeLocalStore(store);
    return;
  }
  const row: Record<string, unknown> = {
    slug: record.slug,
    name: record.name,
    summary: record.summary,
    summary_eu: record.summaryEu ?? "",
    image_url: record.imageUrl,
    image_alt: record.imageAlt ?? "",
    seo_title: record.seoTitle ?? "",
    seo_description: record.seoDescription ?? "",
    seo_title_eu: record.seoTitleEu ?? "",
    seo_description_eu: record.seoDescriptionEu ?? "",
    sort_order: record.sortOrder,
    published: record.published !== false,
    finishes_enabled: record.finishesEnabled !== false,
  };
  await upsertContent(db, "bw_collections", row);
}

export async function deleteCollection(slug: string) {
  await requireWriter();
  const models = await editorModels();
  const used = models.filter((model) => model.collectionSlug === slug);
  if (used.length > 0) {
    throw new Error(`Hay modelos en esta familia: ${used.map((model) => model.name).join(", ")}.`);
  }
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.collections = store.collections.filter((item) => item.slug !== slug);
    store.finishes = store.finishes.filter((item) => item.collectionSlug !== slug);
    store.gallery = store.gallery.map((item) =>
      item.collectionSlug === slug ? { ...item, collectionSlug: null } : item,
    );
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_collections").delete().eq("slug", slug);
  if (error) throw new Error(humanize(error.message));
}

export async function saveModel(record: KitchenModel) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    const index = store.models.findIndex((item) => item.slug === record.slug);
    if (index >= 0) store.models[index] = record;
    else store.models.push(record);
    await writeLocalStore(store);
    return;
  }
  await upsertContent(db, "bw_models", {
    slug: record.slug,
    collection_slug: record.collectionSlug,
    name: record.name,
    summary: record.summary,
    summary_eu: record.summaryEu ?? "",
    headline: record.headline,
    headline_eu: record.headlineEu ?? "",
    image_url: record.imageUrl,
    image_alt: record.imageAlt ?? "",
    seo_title: record.seoTitle ?? "",
    seo_description: record.seoDescription ?? "",
    seo_title_eu: record.seoTitleEu ?? "",
    seo_description_eu: record.seoDescriptionEu ?? "",
    sort_order: record.sortOrder,
    published: record.published !== false,
  });
}

export async function deleteModel(slug: string) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.models = store.models.filter((item) => item.slug !== slug);
    store.modelImages = store.modelImages.filter((item) => item.modelSlug !== slug);
    store.finishes = store.finishes.filter((item) => item.modelSlug !== slug);
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_models").delete().eq("slug", slug);
  if (error) throw new Error(humanize(error.message));
}

export async function saveProject(record: Project) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    const index = store.projects.findIndex((item) => item.slug === record.slug);
    if (index >= 0) store.projects[index] = record;
    else store.projects.push(record);
    await writeLocalStore(store);
    return;
  }
  await upsertContent(db, "bw_projects", {
    slug: record.slug,
    title: record.title,
    title_eu: record.titleEu ?? "",
    summary: record.summary,
    summary_eu: record.summaryEu ?? "",
    image_url: record.imageUrl,
    image_alt: record.imageAlt ?? "",
    seo_title: record.seoTitle ?? "",
    seo_description: record.seoDescription ?? "",
    seo_title_eu: record.seoTitleEu ?? "",
    seo_description_eu: record.seoDescriptionEu ?? "",
    location: record.location,
    location_eu: record.locationEu ?? "",
    collection_slugs: record.collectionSlugs ?? [],
    sort_order: record.sortOrder,
    published: record.published !== false,
  });
}

const philosophyMigration = "Para editar Filosofía, ejecuta supabase/migrations/0010_philosophy.sql en Supabase.";

export async function editorPhilosophy() {
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    return {
      enabled: store.philosophyEnabled !== false,
      page: mergePhilosophy(store.philosophy),
      pendingMigration: false,
    };
  }
  const { data, error } = await db.from("bw_atelier").select("philosophy_enabled, philosophy").eq("id", 1).maybeSingle();
  if (error) {
    if (missingPhilosophyColumn(error.message)) {
      return { enabled: true, page: defaultPhilosophy(), pendingMigration: true };
    }
    throw new Error(humanize(error.message));
  }
  const row = data as { philosophy_enabled?: boolean | null; philosophy?: unknown } | null;
  return {
    enabled: row?.philosophy_enabled !== false,
    page: mergePhilosophy(row?.philosophy),
    pendingMigration: false,
  };
}

export async function savePhilosophySection(enabled: boolean) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.philosophyEnabled = enabled;
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_atelier").update({ philosophy_enabled: enabled }).eq("id", 1);
  if (error) throw new Error(missingPhilosophyColumn(error.message) ? philosophyMigration : humanize(error.message));
}

export async function savePhilosophy(page: PhilosophyPage) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.philosophy = page;
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_atelier").update({ philosophy: page }).eq("id", 1);
  if (error) throw new Error(missingPhilosophyColumn(error.message) ? philosophyMigration : humanize(error.message));
}

export async function saveProjectsSection(enabled: boolean) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.atelier = { ...store.atelier, projectsEnabled: enabled };
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_atelier").update({ projects_enabled: enabled }).eq("id", 1);
  if (error) throw new Error(humanize(error.message));
}

export async function deleteProject(slug: string) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.projects = store.projects.filter((item) => item.slug !== slug);
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_projects").delete().eq("slug", slug);
  if (error) throw new Error(humanize(error.message));
}

export async function saveGalleryItem(record: GalleryItem) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    const index = store.gallery.findIndex((item) => item.slug === record.slug);
    if (index >= 0) store.gallery[index] = record;
    else store.gallery.push(record);
    await writeLocalStore(store);
    return;
  }
  await upsertContent(db, "bw_gallery_items", {
    slug: record.slug,
    title: record.title,
    image_url: record.imageUrl,
    image_alt: record.imageAlt ?? "",
    seo_title: record.seoTitle ?? "",
    seo_description: record.seoDescription ?? "",
    collection_slug: record.collectionSlug,
    sort_order: record.sortOrder,
    published: record.published !== false,
  });
}

export async function deleteGalleryItem(slug: string) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.gallery = store.gallery.filter((item) => item.slug !== slug);
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_gallery_items").delete().eq("slug", slug);
  if (error) throw new Error(humanize(error.message));
}

export async function saveAtelier(record: Atelier) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.atelier = { ...store.atelier, ...record };
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_atelier").upsert({
    id: 1,
    company: record.company,
    address_line_1: record.addressLine1,
    address_line_2: record.addressLine2,
    phone: record.phone,
    phone_href: record.phoneHref,
    email_europe: record.emailEurope,
    email_latam: record.emailLatam,
    tagline: record.tagline,
    tagline_eu: record.taglineEu ?? "",
  });
  if (!error) return;
  if (missingEuColumn(error.message)) {
    const retry = await db.from("bw_atelier").upsert({
      id: 1,
      company: record.company,
      address_line_1: record.addressLine1,
      address_line_2: record.addressLine2,
      phone: record.phone,
      phone_href: record.phoneHref,
      email_europe: record.emailEurope,
      email_latam: record.emailLatam,
      tagline: record.tagline,
    });
    if (retry.error) throw new Error(humanize(retry.error.message));
    if (record.taglineEu?.trim()) throw new Error(euMigration);
    return;
  }
  throw new Error(humanize(error.message));
}

const sortTables = {
  collections: "bw_collections",
  models: "bw_models",
  gallery: "bw_gallery_items",
  projects: "bw_projects",
} as const;

export async function saveSortOrder(kind: SortableKind, slugs: string[]) {
  await requireWriter();
  const unique = slugs.filter((slug, index) => slug && slugs.indexOf(slug) === index);
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    const rank = new Map(unique.map((slug, index) => [slug, index]));
    const place = <T extends { slug: string; sortOrder: number }>(items: T[]) =>
      items
        .map((item) => ({
          ...item,
          sortOrder: rank.get(item.slug) ?? item.sortOrder + unique.length,
        }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
    if (kind === "collections") store.collections = place(store.collections);
    else if (kind === "models") store.models = place(store.models);
    else if (kind === "gallery") store.gallery = place(store.gallery);
    else store.projects = place(store.projects);
    await writeLocalStore(store);
    return;
  }
  for (const [index, slug] of unique.entries()) {
    const { error } = await db.from(sortTables[kind]).update({ sort_order: index }).eq("slug", slug);
    if (error) throw new Error(humanize(error.message));
  }
}

export async function editorSiteSeo() {
  const db = await editorDb();
  if (!db) {
    const atelier = (await readLocalStore()).atelier;
    return {
      seoTitle: atelier.seoTitle ?? "",
      seoDescription: atelier.seoDescription ?? "",
      seoTitleEu: atelier.seoTitleEu ?? "",
      seoDescriptionEu: atelier.seoDescriptionEu ?? "",
      shareImage: atelier.shareImage ?? "",
    };
  }
  let result = await db
    .from("bw_atelier")
    .select("seo_title, seo_description, seo_title_eu, seo_description_eu, share_image")
    .eq("id", 1)
    .maybeSingle();
  if (result.error && missingEuColumn(result.error.message)) {
    result = await db.from("bw_atelier").select("seo_title, seo_description, share_image").eq("id", 1).maybeSingle();
  }
  if (result.error) {
    if (missingSeoColumn(result.error.message)) {
      return { seoTitle: "", seoDescription: "", seoTitleEu: "", seoDescriptionEu: "", shareImage: "" };
    }
    throw new Error(humanize(result.error.message));
  }
  const data = result.data as {
    seo_title?: string | null;
    seo_description?: string | null;
    seo_title_eu?: string | null;
    seo_description_eu?: string | null;
    share_image?: string | null;
  } | null;
  return {
    seoTitle: data?.seo_title ?? "",
    seoDescription: data?.seo_description ?? "",
    seoTitleEu: data?.seo_title_eu ?? "",
    seoDescriptionEu: data?.seo_description_eu ?? "",
    shareImage: data?.share_image ?? "",
  };
}

export async function saveSiteSeo(record: {
  seoTitle: string;
  seoDescription: string;
  seoTitleEu?: string;
  seoDescriptionEu?: string;
  shareImage: string;
}) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.atelier = { ...store.atelier, ...record };
    await writeLocalStore(store);
    return;
  }
  const { error } = await db
    .from("bw_atelier")
    .update({
      seo_title: record.seoTitle,
      seo_description: record.seoDescription,
      seo_title_eu: record.seoTitleEu ?? "",
      seo_description_eu: record.seoDescriptionEu ?? "",
      share_image: record.shareImage,
    })
    .eq("id", 1);
  if (!error) return;
  if (missingEuColumn(error.message)) {
    const retry = await db
      .from("bw_atelier")
      .update({
        seo_title: record.seoTitle,
        seo_description: record.seoDescription,
        share_image: record.shareImage,
      })
      .eq("id", 1);
    if (retry.error) {
      if (missingSeoColumn(retry.error.message)) {
        throw new Error("Falta la sección SEO en Supabase. Ejecuta supabase/migrations/0006_seo.sql.");
      }
      throw new Error(humanize(retry.error.message));
    }
    if (record.seoTitleEu?.trim() || record.seoDescriptionEu?.trim()) throw new Error(euMigration);
    return;
  }
  if (missingSeoColumn(error.message)) {
    throw new Error("Falta la sección SEO en Supabase. Ejecuta supabase/migrations/0006_seo.sql.");
  }
  throw new Error(humanize(error.message));
}

function storagePath(url: string) {
  const marker = "/storage/v1/object/public/bw-images/";
  const index = url.indexOf(marker);
  if (index < 0) return null;
  return decodeURIComponent(url.slice(index + marker.length).split("?")[0] ?? "");
}

export async function editorModelImages(modelSlug: string) {
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    return byOrder(store.modelImages.filter((image) => image.modelSlug === modelSlug));
  }
  const { data, error } = await db
    .from("bw_model_images")
    .select("model_slug, image_url, image_alt, sort_order")
    .eq("model_slug", modelSlug)
    .order("sort_order");
  if (error) throw new Error(humanize(error.message));
  return (data ?? []).map(
    (row): ModelImage => ({
      modelSlug: row.model_slug,
      imageUrl: row.image_url,
      imageAlt: row.image_alt ?? "",
      sortOrder: row.sort_order,
    }),
  );
}

export async function replaceModelImages(modelSlug: string, images: ModelImage[]) {
  await requireWriter();
  const next = byOrder(images).map((image, index) => ({
    ...image,
    modelSlug,
    sortOrder: Number.isFinite(image.sortOrder) ? image.sortOrder : index,
  }));
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.modelImages = [...store.modelImages.filter((image) => image.modelSlug !== modelSlug), ...next];
    await writeLocalStore(store);
    return;
  }

  const previous = await editorModelImages(modelSlug);
  const { error: clearError } = await db.from("bw_model_images").delete().eq("model_slug", modelSlug);
  if (clearError) throw new Error(humanize(clearError.message));

  if (next.length > 0) {
    const { error } = await db.from("bw_model_images").insert(
      next.map((image) => ({
        model_slug: modelSlug,
        image_url: image.imageUrl,
        image_alt: image.imageAlt ?? "",
        sort_order: image.sortOrder,
      })),
    );
    if (error) {
      if (previous.length > 0) {
        await db.from("bw_model_images").insert(
          previous.map((image) => ({
            model_slug: modelSlug,
            image_url: image.imageUrl,
            image_alt: image.imageAlt ?? "",
            sort_order: image.sortOrder,
          })),
        );
      }
      throw new Error(humanize(error.message));
    }
  }

  const kept = new Set(next.map((image) => image.imageUrl));
  const paths = previous
    .filter((image) => !kept.has(image.imageUrl))
    .map((image) => storagePath(image.imageUrl))
    .filter((item): item is string => Boolean(item));
  if (paths.length > 0) await db.storage.from("bw-images").remove(paths);
}

function missingRoleColumn(message: string) {
  const text = message.toLowerCase();
  return (
    (text.includes("role") || text.includes("active")) &&
    (text.includes("schema cache") ||
      text.includes("could not find") ||
      text.includes("column") ||
      text.includes("does not exist"))
  );
}

export async function listEditors(): Promise<EditorAccount[] | null> {
  await requireAdmin();
  const db = await editorDb();
  if (!db) return null;
  const full = await db.from("bw_editors").select("email, role, active, created_at").order("email");
  if (full.error && missingRoleColumn(full.error.message)) {
    const basic = await db.from("bw_editors").select("email, created_at").order("email");
    if (basic.error) throw new Error(humanize(basic.error.message));
    return (basic.data ?? []).map((row) => ({
      email: row.email,
      role: "admin" as const,
      active: true,
      createdAt: row.created_at,
    }));
  }
  if (full.error) throw new Error(humanize(full.error.message));
  return (full.data ?? []).map((row) => ({
    email: row.email,
    role: isEditorRole(row.role) ? row.role : "viewer",
    active: row.active !== false,
    createdAt: row.created_at,
  }));
}

function cleanName(value: string) {
  const name = value.trim().replace(/\s+/g, " ");
  if (name.length > 80) throw new Error("El nombre es demasiado largo.");
  return name;
}

function cleanEmail(email: string) {
  const normalized = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error("Escribe un correo válido.");
  }
  return normalized;
}

async function editorDatabase() {
  const db = await editorDb();
  if (!db) throw new Error("En local no se autorizan usuarios. Conecta tu proyecto de Supabase.");
  return db;
}

async function keepOneAdmin(email: string, nextIsAdmin: boolean) {
  const people = await listEditors();
  if (!people) return;
  const others = people.some((person) => person.email !== email && person.role === "admin" && person.active);
  if (!others && !nextIsAdmin) {
    throw new Error("Tiene que quedar al menos un administrador activo.");
  }
}

export async function addEditor(email: string, role: EditorRole, fullName = "") {
  await requireAdmin();
  const normalized = cleanEmail(email);
  const name = cleanName(fullName);
  const db = await editorDatabase();
  let legacy = false;
  let { error } = await db.from("bw_editors").insert({ email: normalized, role, active: true });
  if (error && missingRoleColumn(error.message)) {
    legacy = true;
    const basic = await db.from("bw_editors").insert({ email: normalized });
    error = basic.error;
  }
  if (error) {
    if (error.code === "23505" || error.message.includes("duplicate")) {
      throw new Error("Ese correo ya tiene acceso. Usa Reenviar enlace.");
    }
    throw new Error(humanize(error.message));
  }
  try {
    await sendEditorInvite(normalized, name);
  } catch (inviteFailure) {
    const detail = inviteFailure instanceof Error ? inviteFailure.message : "No se pudo enviar el correo.";
    throw new Error(`La persona quedó autorizada, pero el correo no salió. ${detail}`);
  }
  return legacy ? "legacy" : "sent";
}

export async function resendEditorInvite(email: string) {
  await requireAdmin();
  const normalized = cleanEmail(email);
  const people = await listEditors();
  if (!people?.some((person) => person.email === normalized)) {
    throw new Error("Ese correo no está autorizado.");
  }
  await sendEditorInvite(normalized);
}

export async function updateEditor(email: string, role: EditorRole, active: boolean) {
  const session = await requireAdmin();
  const normalized = cleanEmail(email);
  if (session.email.toLowerCase() === normalized) {
    throw new Error("No puedes cambiar tu propio rol.");
  }
  await keepOneAdmin(normalized, role === "admin" && active);
  const db = await editorDatabase();
  const { error } = await db.from("bw_editors").update({ role, active }).eq("email", normalized);
  if (error && missingRoleColumn(error.message)) {
    throw new Error("Faltan los roles en Supabase. Ejecuta supabase/migrations/0005_editor_roles.sql.");
  }
  if (error) throw new Error(humanize(error.message));
}

export async function removeEditor(email: string) {
  const session = await requireAdmin();
  const normalized = cleanEmail(email);
  if (session.email.toLowerCase() === normalized) {
    throw new Error("No puedes quitar tu propio acceso.");
  }
  await keepOneAdmin(normalized, false);
  await revokeEditorAuth(normalized);
  const db = await editorDatabase();
  const removed = await db.from("bw_editors").delete({ count: "exact" }).eq("email", normalized);
  if (removed.error) throw new Error(humanize(removed.error.message));
  if (removed.count === 0) {
    throw new Error("Se cerró su cuenta de acceso, pero sigue en la lista. Vuelve a pulsar Eliminar.");
  }
}

const finishColumns =
  "id, collection_slug, model_slug, tipo, name, level, code, reference, alto, ancho, grosor, image_url, sort_order, published";

function mapFinish(row: {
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
}): FinishRecord {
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

export async function editorFinishes(collectionSlug: string): Promise<{ items: FinishRecord[]; ready: boolean }> {
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    return {
      ready: true,
      items: byOrder(store.finishes.filter((item) => item.collectionSlug === collectionSlug)),
    };
  }
  const { data, error } = await db.from("bw_finishes").select(finishColumns).eq("collection_slug", collectionSlug).order("sort_order");
  if (error && missingFinishTable(error.message)) return { items: [], ready: false };
  if (error) throw new Error(humanize(error.message));
  return { ready: true, items: ((data ?? []) as Parameters<typeof mapFinish>[0][]).map(mapFinish) };
}

export async function saveFinish(record: FinishRecord) {
  await requireWriter();
  const db = await editorDb();
  const row = {
    id: record.id,
    collection_slug: record.collectionSlug,
    model_slug: record.modelSlug,
    tipo: record.tipo,
    name: record.name,
    level: record.level,
    code: record.code,
    reference: record.reference,
    alto: record.alto,
    ancho: record.ancho,
    grosor: record.grosor,
    image_url: record.imageUrl,
    sort_order: record.sortOrder,
    published: record.published !== false,
  };
  if (!db) {
    const store = await readLocalStore();
    const index = store.finishes.findIndex((item) => item.id === record.id);
    if (index >= 0) store.finishes[index] = record;
    else store.finishes.push(record);
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_finishes").upsert(row);
  if (error) throw new Error(humanize(error.message));
}

export async function setFinishPublished(id: string, published: boolean) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.finishes = store.finishes.map((item) => (item.id === id ? { ...item, published } : item));
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_finishes").update({ published }).eq("id", id);
  if (error) throw new Error(humanize(error.message));
}

export async function deleteFinish(id: string) {
  await requireWriter();
  const db = await editorDb();
  if (!db) {
    const store = await readLocalStore();
    store.finishes = store.finishes.filter((item) => item.id !== id);
    await writeLocalStore(store);
    return;
  }
  const { error } = await db.from("bw_finishes").delete().eq("id", id);
  if (error) throw new Error(humanize(error.message));
}
