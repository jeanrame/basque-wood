"use client";

import { useEffect, useState } from "react";

export function NoticeToast({ message, tone = "ok" }: { message?: string; tone?: "ok" | "error" }) {
  const [visible, setVisible] = useState(Boolean(message));

  useEffect(() => {
    setVisible(Boolean(message));
    if (!message) return;
    const timer = window.setTimeout(() => setVisible(false), 7000);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (!visible || !message) return null;

  return (
    <div className={tone === "error" ? "cms-toast cms-toast-error" : "cms-toast"} role="status">
      <p>{message}</p>
      <button type="button" onClick={() => setVisible(false)}>
        Cerrar
      </button>
    </div>
  );
}
