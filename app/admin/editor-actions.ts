"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addEditor, removeEditor, resendEditorInvite, updateEditor } from "@/lib/cms/content";
import { isEditorRole } from "@/lib/cms/roles";

const usersPath = "/admin/usuarios";

function message(error: unknown) {
  return error instanceof Error ? error.message : "No se pudo actualizar el acceso.";
}

function roleFrom(formData: FormData) {
  const role = String(formData.get("role") ?? "");
  if (!isEditorRole(role)) throw new Error("Elige un rol válido.");
  return role;
}

export async function addEditorAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  let result: Awaited<ReturnType<typeof addEditor>>;
  try {
    result = await addEditor(email, roleFrom(formData));
  } catch (error) {
    redirect(`${usersPath}?error=${encodeURIComponent(message(error))}`);
  }
  revalidatePath(usersPath);
  redirect(result === "legacy" ? `${usersPath}?guardado=legacy` : `${usersPath}?guardado=invitado`);
}

export async function resendEditorInviteAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  try {
    await resendEditorInvite(email);
  } catch (error) {
    redirect(`${usersPath}?error=${encodeURIComponent(message(error))}`);
  }
  revalidatePath(usersPath);
  redirect(`${usersPath}?guardado=invitado`);
}

export async function updateEditorAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  try {
    await updateEditor(email, roleFrom(formData), formData.get("active") === "on");
  } catch (error) {
    redirect(`${usersPath}?error=${encodeURIComponent(message(error))}`);
  }
  revalidatePath(usersPath);
  redirect(`${usersPath}?guardado=1`);
}

export async function removeEditorAction(formData: FormData) {
  const email = String(formData.get("email") ?? "");
  try {
    await removeEditor(email);
  } catch (error) {
    redirect(`${usersPath}?error=${encodeURIComponent(message(error))}`);
  }
  revalidatePath(usersPath);
  redirect(usersPath);
}
