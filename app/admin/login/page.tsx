import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/app/admin/login/login-form";
import { getEditorSession } from "@/lib/cms/session";
import { websiteDatabaseReady } from "@/lib/supabase/ready";

export const metadata: Metadata = { title: "Entrar al CMS", robots: { index: false, follow: false } };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getEditorSession();
  if (session) redirect("/admin");
  const { error } = await searchParams;

  return (
    <main className="cms cms-login">
      <p className="eyebrow">Basque Wood / CMS</p>
      <h1>Edición</h1>
      {error === "enlace" ? (
        <p className="form-note">El enlace venció o no es válido. Pide que te lo reenvíen desde Usuarios.</p>
      ) : null}
      <LoginForm remote={await websiteDatabaseReady()} />
    </main>
  );
}
