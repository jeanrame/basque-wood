"use client";

import { useRole } from "@/components/admin/access";
import { deleteCollectionAction, deleteGalleryAction, deleteModelAction, deleteProjectAction } from "@/app/admin/content-actions";

const actions = {
  collection: deleteCollectionAction,
  model: deleteModelAction,
  gallery: deleteGalleryAction,
  project: deleteProjectAction,
};

export function DeleteButton({
  kind,
  slug,
}: {
  kind: keyof typeof actions;
  slug: string;
}) {
  const locked = useRole() === "viewer";
  if (locked) return null;

  return (
    <form
      action={actions[kind]}
      onSubmit={(event) => {
        if (!window.confirm("¿Eliminar este contenido?")) event.preventDefault();
      }}
    >
      <input type="hidden" name="slug" value={slug} />
      <button className="button button-line cms-delete" type="submit">
        Eliminar
      </button>
    </form>
  );
}
