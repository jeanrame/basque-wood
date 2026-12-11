"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const COPY: Record<string, string> = {
  guardado: "Listo. Los cambios se guardaron.",
  eliminado: "Listo. Se eliminó.",
  mensaje: "Listo. El mensaje se actualizó.",
};

export function CmsToast() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const aviso = params.get("aviso") ?? "";
  const message = COPY[aviso] || "";
  const [visible, setVisible] = useState(Boolean(message));

  useEffect(() => {
    setVisible(Boolean(message));
    if (!message) return;
    const timer = window.setTimeout(clear, 7000);
    return () => window.clearTimeout(timer);

    function clear() {
      const next = new URLSearchParams(params.toString());
      next.delete("aviso");
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }
  }, [message, params, pathname, router]);

  if (!visible || !message) return null;

  return (
    <div className="cms-toast" role="status">
      <p>{message}</p>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          const next = new URLSearchParams(params.toString());
          next.delete("aviso");
          const query = next.toString();
          router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
        }}
      >
        Cerrar
      </button>
    </div>
  );
}
