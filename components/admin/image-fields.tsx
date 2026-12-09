export function ImageFields({ url, alt }: { url?: string | null; alt?: string }) {
  return (
    <>
      <label className="field">
        <span>Imagen</span>
        <input name="imageUrl" defaultValue={url ?? ""} placeholder="/images/foto.jpg" />
      </label>
      <label className="field">
        <span>O sube un archivo</span>
        <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" />
      </label>
      <label className="field">
        <span>Texto de la imagen</span>
        <input
          name="imageAlt"
          defaultValue={alt ?? ""}
          placeholder="Qué se ve en la foto, en una frase"
        />
      </label>
      <p className="cms-muted">
        Ese texto es el alt. Describe la foto en una frase: lo leen Google y quien usa un lector de pantalla.
        Las páginas nuevas deben llevar el suyo.
      </p>
    </>
  );
}
