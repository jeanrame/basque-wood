export function SeoFields({ title, description }: { title?: string; description?: string }) {
  return (
    <fieldset className="cms-seo">
      <legend>SEO</legend>
      <p className="cms-muted">
        Si los dejas vacíos, el sitio usa el título y el resumen visibles. Unos 70 caracteres para el título y 160
        para la descripción se leen mejor en Google.
      </p>
      <label className="field">
        <span>Título en buscadores</span>
        <input name="seoTitle" maxLength={70} defaultValue={title ?? ""} />
      </label>
      <label className="field">
        <span>Descripción en buscadores</span>
        <textarea name="seoDescription" maxLength={160} rows={3} defaultValue={description ?? ""} />
      </label>
    </fieldset>
  );
}
