"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addEditor, removeEditor } from "@/lib/cms/content";

function message(error: unknown) {
  return error instanceof Error ? error.message : "No se pudo actualizar el acceso.";
}

export async function addEditorAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  try {
    await addEditor(email);
  } catch (error) {
    redirect(`/admin/editores?error=${encodeURIComponent(message(error))}`);
  }
  revalidatePath("/admin/editores");
  redirect("/admin/editores?guardado=1");
}

export async function removeEditorAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  try {
    await removeEditor(email);
  } catch (error) {
    redirect(`/admin/editores?error=${encodeURIComponent(message(error))}`);
  }
  revalidatePath("/admin/editores");
  redirect("/admin/editores");
}
