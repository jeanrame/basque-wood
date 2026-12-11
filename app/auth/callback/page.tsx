"use client";

import { createBrowserClient } from "@supabase/ssr";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) {
      router.replace("/admin/login?error=enlace");
      return;
    }

    const supabase = createBrowserClient(url, key);
    const params = new URLSearchParams(window.location.search);
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const code = params.get("code");
    const tokenHash = params.get("token_hash");
    const type = params.get("type");
    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");

    async function enter() {
      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
          window.location.assign("/auth/clave");
          return;
        }
      }
      if (tokenHash && (type === "invite" || type === "magiclink" || type === "email" || type === "signup" || type === "recovery")) {
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
        if (!error) {
          window.location.assign("/auth/clave");
          return;
        }
      }
      if (accessToken && refreshToken) {
        const { error } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (!error) {
          window.location.assign("/auth/clave");
          return;
        }
      }
      const { data } = await supabase.auth.getSession();
      router.replace(data.session ? "/admin" : "/admin/login?error=enlace");
    }

    void enter();
  }, [router]);

  return (
    <main className="cms cms-login">
      <p className="eyebrow">Basque Wood / CMS</p>
      <h1>Entrando…</h1>
    </main>
  );
}
