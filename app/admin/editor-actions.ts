"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addEditor, listEditors, removeEditor, resendEditorInvite, updateEditor } from "@/lib/cms/content";
import { createEditorAccessLink } from "@/lib/cms/invite";
import { requireAdmin } from "@/lib/cms/session";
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
    result = await addEditor(email, roleFrom(formData), String(formData.get("fullName") ?? ""));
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

export async function editorAccessLinkAction(email: string): Promise<{ link: string } | { error: string }> {
  const normalized = email.trim().toLowerCase();
  try {
    await requireAdmin();
    const people = await listEditors();
    if (!people?.some((person) => person.email.toLowerCase() === normalized)) {
      return { error: "Ese correo no está autorizado." };
    }
    return { link: await createEditorAccessLink(normalized) };
  } catch (error) {
    return { error: message(error) };
  }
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
  redirect(`${usersPath}?guardado=quitado`);
}
