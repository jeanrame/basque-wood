import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PasswordForm } from "@/app/auth/clave/password-form";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Elige tu contraseña",
  robots: { index: false, follow: false },
};

export default async function ChoosePasswordPage() {
  if (!supabaseEnv()) redirect("/admin/login");
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) redirect("/admin/login?error=enlace");

  return (
    <main className="cms cms-login">
      <p className="eyebrow">Basque Wood / CMS</p>
      <h1>Elige tu contraseña</h1>
      <p className="form-note">
        El enlace identificó a {data.user.email}. A partir de ahora entrarás con este correo y la contraseña que
        guardes aquí.
      </p>
      <PasswordForm />
    </main>
  );
}
