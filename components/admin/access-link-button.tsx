"use client";

import { useState } from "react";
import { editorAccessLinkAction } from "@/app/admin/editor-actions";

export function AccessLinkButton({ email, quiet = false }: { email: string; quiet?: boolean }) {
  const [pending, setPending] = useState(false);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function create() {
    setPending(true);
    setCopied(false);
    setError("");
    const result = await editorAccessLinkAction(email);
    setPending(false);
    if ("error" in result) {
      setLink("");
      setError(result.error);
      return;
    }
    setLink(result.link);
    try {
      await navigator.clipboard.writeText(result.link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={quiet ? "cms-access-link is-quiet" : "cms-access-link"}>
      <button className={quiet ? "cms-text-button" : "button button-line"} type="button" onClick={create} disabled={pending}>
        {pending ? "Creando…" : "Copiar enlace"}
      </button>
      {copied ? <span>Enlace copiado. Mándalo solo a esa persona; caduca pronto.</span> : null}
      {link && !copied ? (
        <input readOnly value={link} aria-label="Enlace de acceso" onFocus={(event) => event.currentTarget.select()} />
      ) : null}
      {error ? <span className="cms-access-error">{error}</span> : null}
    </div>
  );
}
