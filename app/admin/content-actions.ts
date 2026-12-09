"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  deleteCollection,
  deleteGalleryItem,
  deleteModel,
  deleteProject,
  editorCollections,
  editorGallery,
  editorModels,
  editorProjects,
  saveAtelier,
  saveCollection,
  saveGalleryItem,
  replaceModelImages,
  saveModel,
  saveProject,
  setLeadStatus,
} from "@/lib/cms/content";
import type { LeadStatus } from "@/lib/content/types";
import { saveUploadedImage, saveUploadedImages } from "@/lib/cms/upload";
import { slugify } from "@/lib/cms/slug";
import type { Atelier } from "@/lib/content/types";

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

function hasFile(formData: FormData) {
  const file = formData.get("image");
  return file instanceof File && file.size > 0;
}

async function chosenImage(formData: FormData) {
  return (await saveUploadedImage(formData.get("image"))) || text(formData, "imageUrl");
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
      return { ok: false, error: "Ya existe una colección con ese nombre." };
    }
    await saveCollection({
      slug,
      name,
      summary,
      imageUrl: await chosenImage(formData),
      imageAlt: text(formData, "imageAlt"),
      sortOrder: order(formData),
      published: visible(formData),
    });
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect("/admin/colecciones");
}

export async function deleteCollectionAction(formData: FormData) {
  try {
    await deleteCollection(text(formData, "slug"));
    refresh();
  } catch (error) {
    rethrowNext(error);
    redirect(`/admin/colecciones/${text(formData, "slug")}?error=${encodeURIComponent(error instanceof Error ? error.message : "No se pudo eliminar.")}`);
  }
  redirect("/admin/colecciones");
}

export async function saveModelAction(_state: EditorState, formData: FormData): Promise<EditorState> {
  const name = text(formData, "name");
  const collectionSlug = text(formData, "collectionSlug");
  if (!name || !collectionSlug || (!hasFile(formData) && !text(formData, "imageUrl"))) {
    return { ok: false, error: "Nombre, colección e imagen son obligatorios." };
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
      headline: text(formData, "headline"),
      imageUrl: await chosenImage(formData),
      imageAlt: text(formData, "imageAlt"),
      sortOrder: order(formData),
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
  redirect("/admin/modelos");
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
  redirect("/admin/modelos");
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
      collectionSlug: text(formData, "collectionSlug") || null,
      sortOrder: order(formData),
      published: visible(formData),
    });
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect("/admin/archivo");
}

export async function deleteGalleryAction(formData: FormData) {
  const slug = text(formData, "slug");
  try {
    await deleteGalleryItem(slug);
    refresh();
  } catch (error) {
    rethrowNext(error);
    redirect(`/admin/archivo/${slug}?error=${encodeURIComponent(error instanceof Error ? error.message : "No se pudo eliminar.")}`);
  }
  redirect("/admin/archivo");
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
      summary: text(formData, "summary"),
      imageUrl: (await chosenImage(formData)) || null,
      imageAlt: text(formData, "imageAlt"),
      location: text(formData, "location") || null,
      sortOrder: order(formData),
      published: visible(formData),
    });
    refresh();
  } catch (error) {
    return failure(error);
  }
  redirect("/admin/proyectos");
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
  redirect("/admin/proyectos");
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
  redirect(next);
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
  redirect("/admin/atelier?guardado=1");
}
