"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  deleteCollection,
  deleteFinish,
  deleteGalleryItem,
  deleteModel,
  deleteProject,
  editorCollections,
  editorFinishes,
  editorGallery,
  editorModels,
  editorProjects,
  saveAtelier,
  saveCollection,
  saveFinish,
  saveGalleryItem,
  replaceModelImages,
  saveModel,
  saveProject,
  savePhilosophy,
  savePhilosophySection,
  saveProjectsSection,
  saveSiteSeo,
  setFinishPublished,
  saveSortOrder,
  setLeadStatus,
  type SortableKind,
} from "@/lib/cms/content";
import type { LeadStatus } from "@/lib/content/types";
import { saveUploadedImage, saveUploadedImages } from "@/lib/cms/upload";
import { slugify } from "@/lib/cms/slug";
import { defaultPhilosophy, type PhilosophyPage } from "@/lib/content/philosophy";
import type { Atelier } from "@/lib/content/types";
import { finishTypes } from "@/lib/finishes";

export type EditorState = { ok: true } | { ok: false; error: string } | null;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function order(formData: FormData) {
  const value = Number.parseInt(text(formData, "sortOrder"), 10);
  return Number.isFinite(value) ? value : 0;
}

function visible(formData: FormData) {
  return formData.get("published") === "on";
}

function rethrowNext(error: unknown) {
  if (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_")
  ) {
    throw error;
  }
}

function failure(error: unknown): EditorState {
  rethrowNext(error);
  return { ok: false, error: error instanceof Error ? error.message : "No se pudo guardar." };
}

function refresh() {
  revalidatePath("/", "layout");
}

async function chosenCollections(formData: FormData) {
  const allowed = new Set((await editorCollections()).map((collection) => collection.slug));
  return formData
    .getAll("collectionSlugs")
    .map((value) => String(value))
    .filter((slug, index, all) => allowed.has(slug) && all.indexOf(slug) === index);
}

export async function savePhilosophySectionAction(formData: FormData) {
  try {
    await savePhilosophySection(formData.get("philosophyEnabled") === "on");
    refresh();
  } catch (error) {
    rethrowNext(error);
    const message = error instanceof Error ? error.message : "No se pudo guardar.";
    redirect(`/admin/filosofia?error=${encodeURIComponent(message)}`);
  }
  redirect("/admin/filosofia?aviso=guardado");
}

async function philosophyImage(formData: FormData, fileKey: string, urlKey: string, fallback: string) {
  return (await saveUploadedImage(formData.get(fileKey), "philosophy")) || text(formData, urlKey) || fallback;
}

export async function savePhilosophyAction(_state: EditorState, formData: FormData): Promise<EditorState> {
  const base = defaultPhilosophy();
  try {
    const page: PhilosophyPage = {
      line1: text(formData, "line1"),
      line1Eu: text(formData, "line1Eu"),
      line2: text(formData, "line2"),
      line2Eu: text(formData, "line2Eu"),
      lede: text(formData, "lede"),
      ledeEu: text(formData, "ledeEu"),
      body: text(formData, "body"),
      bodyEu: text(formData, "bodyEu"),
      heroImageUrl: await philosophyImage(formData, "heroImage", "heroImageUrl", base.heroImageUrl),
      heroImageAlt: text(formData, "heroImageAlt"),
      heroImageAltEu: text(formData, "heroImageAltEu"),
      principles: base.principles.map((_, index) => ({
        title: text(formData, `p${index}title`),
        titleEu: text(formData, `p${index}titleEu`),
        text: text(formData, `p${index}text`),
        textEu: text(formData, `p${index}textEu`),
      })),
      matter: text(formData, "matter"),
      matterEu: text(formData, "matterEu"),
      textures: text(formData, "textures"),
      texturesEu: text(formData, "texturesEu"),
      materialsLede: text(formData, "materialsLede"),
      materialsLedeEu: text(formData, "materialsLedeEu"),
      materials: base.materials.map((item, index) => ({
        name: text(formData, `m${index}name`),
        nameEu: text(formData, `m${index}nameEu`),
        text: text(formData, `m${index}text`),
        textEu: text(formData, `m${index}textEu`),
        imageUrl: text(formData, `m${index}imageUrl`) || item.imageUrl,
      })),
      caption: text(formData, "caption"),
      captionEu: text(formData, "captionEu"),
      seoTitle: text(formData, "seoTitle").slice(0, 70),
      seoTitleEu: text(formData, "seoTitleEu").slice(0, 70),
      seoDescription: text(formData, "seoDescription").slice(0, 160),
      seoDescriptionEu: text(formData, "seoDescriptionEu").slice(0, 160),
    };
    for (let index = 0; index < page.materials.length; index += 1) {
      const uploaded = await saveUploadedImage(formData.get(`m${index}image`), "philosophy");
      if (uploaded) page.materials[index].imageUrl = uploaded;
    }
    await savePhilosophy(page);
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect("/admin/filosofia?aviso=guardado");
}

export async function saveProjectsSectionAction(formData: FormData) {
  try {
    await saveProjectsSection(formData.get("projectsEnabled") === "on");
    refresh();
  } catch (error) {
    rethrowNext(error);
    const message = error instanceof Error ? error.message : "No se pudo guardar.";
    redirect(`/admin/proyectos?error=${encodeURIComponent(message)}`);
  }
  redirect("/admin/proyectos?aviso=guardado");
}

function hasFile(formData: FormData) {
  const file = formData.get("image");
  return file instanceof File && file.size > 0;
}

async function chosenImage(formData: FormData) {
  return (await saveUploadedImage(formData.get("image"))) || text(formData, "imageUrl");
}

function seo(formData: FormData) {
  return {
    seoTitle: text(formData, "seoTitle").slice(0, 70),
    seoDescription: text(formData, "seoDescription").slice(0, 160),
    seoTitleEu: text(formData, "seoTitleEu").slice(0, 70),
    seoDescriptionEu: text(formData, "seoDescriptionEu").slice(0, 160),
  };
}

function nextOrder(items: { sortOrder: number }[]) {
  return items.reduce((max, item) => Math.max(max, item.sortOrder), -1) + 1;
}

function phoneHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export async function saveCollectionAction(_state: EditorState, formData: FormData): Promise<EditorState> {
  const name = text(formData, "name");
  const summary = text(formData, "summary");
  if (!name || !summary || (!hasFile(formData) && !text(formData, "imageUrl"))) {
    return { ok: false, error: "Nombre, resumen e imagen son obligatorios." };
  }
  const existing = text(formData, "slug");
  const slug = existing || slugify(name);
  if (!slug) return { ok: false, error: "El nombre no produce un identificador válido." };

  try {
    if (!existing && (await editorCollections()).some((item) => item.slug === slug)) {
      return { ok: false, error: "Ya existe una familia con ese nombre." };
    }
    await saveCollection({
      slug,
      name,
      summary,
      summaryEu: text(formData, "summaryEu"),
      imageUrl: await chosenImage(formData),
      imageAlt: text(formData, "imageAlt"),
      ...seo(formData),
      sortOrder: existing ? order(formData) : nextOrder(await editorCollections()),
      published: visible(formData),
      finishesEnabled: formData.get("finishesEnabled") === "on",
    });
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect(`/admin/colecciones/${slug}?aviso=guardado`);
}

export async function deleteCollectionAction(formData: FormData) {
  try {
    await deleteCollection(text(formData, "slug"));
    refresh();
  } catch (error) {
    rethrowNext(error);
    redirect(`/admin/colecciones/${text(formData, "slug")}?error=${encodeURIComponent(error instanceof Error ? error.message : "No se pudo eliminar.")}`);
  }
  redirect("/admin/colecciones?aviso=eliminado");
}

export async function saveModelAction(_state: EditorState, formData: FormData): Promise<EditorState> {
  const name = text(formData, "name");
  const collectionSlug = text(formData, "collectionSlug");
  if (!name || !collectionSlug || (!hasFile(formData) && !text(formData, "imageUrl"))) {
    return { ok: false, error: "Nombre, familia e imagen son obligatorios." };
  }
  const existing = text(formData, "slug");
  const slug = existing || slugify(name);
  if (!slug) return { ok: false, error: "El nombre no produce un identificador válido." };

  try {
    if (!existing && (await editorModels()).some((item) => item.slug === slug)) {
      return { ok: false, error: "Ya existe un modelo con ese nombre." };
    }
    await saveModel({
      slug,
      collectionSlug,
      name,
      summary: text(formData, "summary"),
      summaryEu: text(formData, "summaryEu"),
      headline: text(formData, "headline"),
      headlineEu: text(formData, "headlineEu"),
      imageUrl: await chosenImage(formData),
      imageAlt: text(formData, "imageAlt"),
      ...seo(formData),
      sortOrder: existing ? order(formData) : nextOrder(await editorModels()),
      published: visible(formData),
    });
    if (formData.get("galleryTouched") === "1") {
      const urls = formData.getAll("galleryUrl").map((value) => String(value).trim());
      const alts = formData.getAll("galleryAlt").map((value) => String(value).trim());
      const orders = formData.getAll("galleryOrder").map((value) => Number.parseInt(String(value), 10));
      const removed = new Set(formData.getAll("galleryRemove").map((value) => String(value)));
      const kept = urls.flatMap((imageUrl, index) => {
        if (!imageUrl || removed.has(imageUrl)) return [];
        return [
          {
            modelSlug: slug,
            imageUrl,
            imageAlt: alts[index] ?? "",
            sortOrder: Number.isFinite(orders[index]) ? orders[index] : index,
          },
        ];
      });
      const uploaded = await saveUploadedImages(formData.getAll("gallery"), `models/${slug}`);
      const sharedAlt = text(formData, "galleryNewAlt");
      const start = kept.reduce((max, image) => Math.max(max, image.sortOrder), -1) + 1;
      await replaceModelImages(slug, [
        ...kept,
        ...uploaded.map((imageUrl, index) => ({
          modelSlug: slug,
          imageUrl,
          imageAlt: sharedAlt || `Detalle de la cocina ${name}`,
          sortOrder: start + index,
        })),
      ]);
    }
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect("/admin/modelos?aviso=guardado");
}

export async function deleteModelAction(formData: FormData) {
  const slug = text(formData, "slug");
  try {
    await deleteModel(slug);
    refresh();
  } catch (error) {
    rethrowNext(error);
    redirect(`/admin/modelos/${slug}?error=${encodeURIComponent(error instanceof Error ? error.message : "No se pudo eliminar.")}`);
  }
  redirect("/admin/modelos?aviso=eliminado");
}

export async function saveGalleryAction(_state: EditorState, formData: FormData): Promise<EditorState> {
  const title = text(formData, "title");
  if (!title || (!hasFile(formData) && !text(formData, "imageUrl"))) {
    return { ok: false, error: "Título e imagen son obligatorios." };
  }
  const existing = text(formData, "slug");
  const slug = existing || slugify(title);
  if (!slug) return { ok: false, error: "El título no produce un identificador válido." };

  try {
    if (!existing && (await editorGallery()).some((item) => item.slug === slug)) {
      return { ok: false, error: "Ya existe una pieza con ese título." };
    }
    await saveGalleryItem({
      slug,
      title,
      imageUrl: await chosenImage(formData),
      imageAlt: text(formData, "imageAlt"),
      ...seo(formData),
      collectionSlug: text(formData, "collectionSlug") || null,
      sortOrder: existing ? order(formData) : nextOrder(await editorGallery()),
      published: visible(formData),
    });
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect("/admin/proyectos?aviso=guardado");
}

export async function deleteGalleryAction(formData: FormData) {
  const slug = text(formData, "slug");
  try {
    await deleteGalleryItem(slug);
    refresh();
  } catch (error) {
    rethrowNext(error);
    redirect(`/admin/proyectos?error=${encodeURIComponent(error instanceof Error ? error.message : "No se pudo eliminar.")}`);
  }
  redirect("/admin/proyectos?aviso=eliminado");
}

export async function saveProjectAction(_state: EditorState, formData: FormData): Promise<EditorState> {
  const title = text(formData, "title");
  if (!title) return { ok: false, error: "El título es obligatorio." };
  const existing = text(formData, "slug");
  const slug = existing || slugify(title);
  if (!slug) return { ok: false, error: "El título no produce un identificador válido." };

  try {
    if (!existing && (await editorProjects()).some((item) => item.slug === slug)) {
      return { ok: false, error: "Ya existe un proyecto con ese título." };
    }
    await saveProject({
      slug,
      title,
      titleEu: text(formData, "titleEu"),
      summary: text(formData, "summary"),
      summaryEu: text(formData, "summaryEu"),
      imageUrl: (await chosenImage(formData)) || null,
      imageAlt: text(formData, "imageAlt"),
      ...seo(formData),
      location: text(formData, "location") || null,
      locationEu: text(formData, "locationEu"),
      collectionSlugs: await chosenCollections(formData),
      sortOrder: existing ? order(formData) : nextOrder(await editorProjects()),
      published: visible(formData),
    });
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect("/admin/proyectos?aviso=guardado");
}

export async function deleteProjectAction(formData: FormData) {
  const slug = text(formData, "slug");
  try {
    await deleteProject(slug);
    refresh();
  } catch (error) {
    rethrowNext(error);
    redirect(`/admin/proyectos/${slug}?error=${encodeURIComponent(error instanceof Error ? error.message : "No se pudo eliminar.")}`);
  }
  redirect("/admin/proyectos?aviso=eliminado");
}

export async function saveOrderAction(kind: SortableKind, slugs: string[]): Promise<EditorState> {
  try {
    await saveSortOrder(kind, slugs);
    refresh();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

const leadStatuses: LeadStatus[] = ["new", "contacted", "qualified", "closed"];

export async function setLeadStatusAction(formData: FormData) {
  const id = text(formData, "id");
  const status = text(formData, "status");
  const next = text(formData, "next") || "/admin/leads";
  if (id && leadStatuses.includes(status as LeadStatus)) {
    await setLeadStatus(id, status as LeadStatus);
    refresh();
  }
  const joiner = next.includes("?") ? "&" : "?";
  redirect(`${next}${joiner}aviso=mensaje`);
}

export async function saveSiteSeoAction(_state: EditorState, formData: FormData): Promise<EditorState> {
  try {
    const shareUpload = await saveUploadedImage(formData.get("image"));
    await saveSiteSeo({
      seoTitle: text(formData, "seoTitle").slice(0, 70),
      seoDescription: text(formData, "seoDescription").slice(0, 160),
      seoTitleEu: text(formData, "seoTitleEu").slice(0, 70),
      seoDescriptionEu: text(formData, "seoDescriptionEu").slice(0, 160),
      shareImage: shareUpload || text(formData, "shareImage"),
    });
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect("/admin/seo?aviso=guardado");
}

export async function saveAtelierAction(_state: EditorState, formData: FormData): Promise<EditorState> {
  const record: Atelier = {
    company: text(formData, "company"),
    addressLine1: text(formData, "addressLine1"),
    addressLine2: text(formData, "addressLine2"),
    phone: text(formData, "phone"),
    phoneHref: phoneHref(text(formData, "phone")),
    emailEurope: text(formData, "emailEurope"),
    emailLatam: text(formData, "emailLatam"),
    tagline: text(formData, "tagline"),
    taglineEu: text(formData, "taglineEu"),
  };
  if (!record.company || !record.phone || !record.emailEurope || !record.tagline) {
    return { ok: false, error: "Empresa, teléfono, correo de Europa y texto son obligatorios." };
  }
  try {
    await saveAtelier(record);
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect("/admin/atelier?aviso=guardado");
}

function finishBack(slug: string, error: unknown): never {
  rethrowNext(error);
  const message = error instanceof Error ? error.message : "No se pudo guardar el acabado.";
  redirect(`/admin/colecciones/${slug}?error=${encodeURIComponent(message)}`);
}

export async function saveFinishAction(_state: EditorState, formData: FormData): Promise<EditorState> {
  const collectionSlug = text(formData, "collectionSlug");
  const modelSlug = text(formData, "modelSlug");
  const tipo = text(formData, "tipo").toUpperCase();
  const name = text(formData, "finishName");
  const level = text(formData, "level").replace(/^n/i, "");
  const code = text(formData, "code").toUpperCase();
  const reference = text(formData, "reference");
  const alto = text(formData, "alto");
  const ancho = text(formData, "ancho");
  const grosor = text(formData, "grosor");
  const models = (await editorModels()).filter((model) => model.collectionSlug === collectionSlug);
  if (!collectionSlug || !models.some((model) => model.slug === modelSlug)) {
    return { ok: false, error: "Elige un modelo de esta familia." };
  }
  if (!finishTypes.includes(tipo as (typeof finishTypes)[number])) {
    return { ok: false, error: "Elige el tipo: laminados, lacas, rechapados o vitrinas." };
  }
  if (name.length < 2) return { ok: false, error: "Escribe el nombre del acabado, por ejemplo Laminado Basic." };
  if (!/^\d{1,2}$/.test(level)) return { ok: false, error: "El nivel es un número. Usa 0 para “Cotiza con tu agente”." };
  if (code.length < 2) return { ok: false, error: "Escribe el código de la referencia." };
  if (reference.length < 2) return { ok: false, error: "Escribe el nombre de la muestra." };
  if (![alto, ancho, grosor].every((value) => /^\d{1,4}$/.test(value))) {
    return { ok: false, error: "Alto, ancho y grosor van en milímetros, solo números." };
  }
  const imageUrl = await chosenImage(formData);
  if (!imageUrl) return { ok: false, error: "Añade la foto de la muestra." };

  try {
    const current = await editorFinishes(collectionSlug);
    if (!current.ready) {
      return { ok: false, error: "Falta la tabla de acabados. Ejecuta supabase/migrations/0007_finishes.sql en Supabase." };
    }
    await saveFinish({
      id: crypto.randomUUID(),
      collectionSlug,
      modelSlug,
      tipo,
      name,
      level,
      code,
      reference,
      alto,
      ancho,
      grosor,
      imageUrl,
      sortOrder: nextOrder(current.items),
      published: visible(formData),
    });
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect(`/admin/colecciones/${collectionSlug}?aviso=guardado`);
}

export async function setFinishPublishedAction(formData: FormData) {
  const collectionSlug = text(formData, "collectionSlug");
  try {
    await setFinishPublished(text(formData, "id"), formData.get("published") === "on");
    refresh();
  } catch (error) {
    finishBack(collectionSlug, error);
  }
  redirect(`/admin/colecciones/${collectionSlug}?aviso=guardado`);
}

export async function deleteFinishAction(formData: FormData) {
  const collectionSlug = text(formData, "collectionSlug");
  try {
    await deleteFinish(text(formData, "id"));
    refresh();
  } catch (error) {
    finishBack(collectionSlug, error);
  }
  redirect(`/admin/colecciones/${collectionSlug}?aviso=eliminado`);
}
