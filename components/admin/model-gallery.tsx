import type { ModelImage } from "@/lib/content/types";

export function ModelGallery({ images }: { images: ModelImage[] }) {
  return (
    <fieldset className="cms-gallery">
      <legend>Galería</legend>
      <input type="hidden" name="galleryTouched" value="1" />
      <p className="cms-muted">
        La imagen de arriba es la portada. Estas fotos salen debajo, en el orden que indiques. Puedes subir varias a la vez.
      </p>
      {images.map((image) => (
        <div className="cms-gallery-row" key={`${image.sortOrder}-${image.imageUrl}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.imageUrl} alt="" />
          <input type="hidden" name="galleryUrl" value={image.imageUrl} />
          <label className="field">
            <span>Texto de la foto</span>
            <input name="galleryAlt" defaultValue={image.imageAlt ?? ""} />
          </label>
          <label className="field">
            <span>Orden</span>
            <input name="galleryOrder" type="number" defaultValue={image.sortOrder} />
          </label>
          <label className="field cms-check">
            <input type="checkbox" name="galleryRemove" value={image.imageUrl} />
            <span>Quitar</span>
          </label>
        </div>
      ))}
      <label className="field">
        <span>Añadir fotos</span>
        <input name="gallery" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple />
      </label>
      <label className="field">
        <span>Texto de las fotos nuevas</span>
        <input name="galleryNewAlt" placeholder="Qué se ve, en una frase. Si lo dejas vacío, se usa el nombre del modelo." />
      </label>
    </fieldset>
  );
}
