"use client";

import { deleteFinishAction, setFinishPublishedAction } from "@/app/admin/content-actions";
import { useRole } from "@/components/admin/access";

export function FinishControls({
  id,
  collectionSlug,
  published,
}: {
  id: string;
  collectionSlug: string;
  published: boolean;
}) {
  const locked = useRole() === "viewer";
  if (locked) return <span>{published ? "Visible" : "Oculto"}</span>;

  return (
    <div className="cms-finish-actions">
      <form action={setFinishPublishedAction}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="collectionSlug" value={collectionSlug} />
        <input type="hidden" name="published" value={published ? "off" : "on"} />
        <button className="button button-line" type="submit">
          {published ? "Desactivar" : "Activar"}
        </button>
      </form>
      <form
        action={deleteFinishAction}
        onSubmit={(event) => {
          if (!window.confirm("¿Quitar este acabado?")) event.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="collectionSlug" value={collectionSlug} />
        <button className="button button-line" type="submit">
          Quitar
        </button>
      </form>
    </div>
  );
}
