import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Contenido" };

const pages = [
  { href: "/admin/colecciones", title: "Colecciones", note: "Insignia, Esenciales y Clásicas", path: "/colecciones" },
  { href: "/admin/modelos", title: "Modelos", note: "Fichas de cada cocina", path: "/colecciones" },
  { href: "/admin/archivo", title: "Archivo", note: "Mosaico de materiales y obras", path: "/archivo" },
  { href: "/admin/proyectos", title: "Proyectos", note: "Obras y lugares", path: "/proyectos" },
  { href: "/admin/atelier", title: "Contacto", note: "Datos del atelier", path: "/contacto" },
  { href: "/admin/acabados", title: "Catálogo técnico", note: "Lacas y rechapados", path: "/catalogo" },
];

export default function ContentIndexPage() {
  return (
    <>
      <h1>Contenido</h1>
      <p className="cms-kicker">Páginas y piezas que se publican en el sitio.</p>
      <ul className="cms-list">
        {pages.map((page) => (
          <li key={page.href}>
            <Link href={page.href}>
              <strong>{page.title}</strong>
              <span>
                {page.note} · {page.path}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
