import "server-only";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/supabase/env";

const types: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const bucket = "bw-images";

function filenameFor(extension: string) {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;
}

function storageError(message: string) {
  if (message.includes("Bucket not found") || message.includes("bw-images")) {
    return "Falta el bucket bw-images. Ejecuta supabase/migrations/0004_storage_and_editors.sql en tu proyecto.";
  }
  if (message.includes("row-level security") || message.includes("permission denied")) {
    return "Supabase rechazó la foto. Tu correo tiene que estar en bw_editors y la migración 0004 tiene que estar aplicada.";
  }
  return `No se pudo guardar la imagen. ${message}`;
}

async function uploadToStorage(file: File, folder: string, filename: string) {
  const supabase = await createSupabaseServerClient();
  const objectPath = `${folder}/${filename}`.replace(/\/+/g, "/");
  const { error } = await supabase.storage.from(bucket).upload(objectPath, Buffer.from(await file.arrayBuffer()), {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error(storageError(error.message));
  const { data } = supabase.storage.from(bucket).getPublicUrl(objectPath);
  return data.publicUrl;
}

async function uploadToDisk(file: File, filename: string) {
  const directory = path.join(process.cwd(), "public", "uploads");
  try {
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String(error.code) : "";
    if (code === "EROFS" || code === "EPERM" || code === "EACCES") {
      throw new Error(
        "Este servidor no puede guardar archivos en disco. Conecta tu proyecto de Supabase para subirlos al bucket bw-images.",
      );
    }
    throw error;
  }
  return `/uploads/${filename}`;
}

export async function saveUploadedImage(value: FormDataEntryValue | null, folder = "site") {
  if (!(value instanceof File) || value.size === 0) return "";
  if (value.size > 8 * 1024 * 1024) throw new Error("La imagen supera 8 MB.");
  const extension = types[value.type];
  if (!extension) throw new Error("Usa una imagen JPG, PNG, WebP o AVIF.");
  const filename = filenameFor(extension);
  if (supabaseEnv()) return uploadToStorage(value, folder, filename);
  return uploadToDisk(value, filename);
}

export async function saveUploadedImages(values: FormDataEntryValue[], folder = "site") {
  const urls: string[] = [];
  for (const value of values) {
    const url = await saveUploadedImage(value, folder);
    if (url) urls.push(url);
  }
  return urls;
}
