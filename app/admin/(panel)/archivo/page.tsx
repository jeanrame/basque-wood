import type { Metadata } from "next";
import Link from "next/link";
import { editorGallery } from "@/lib/cms/content";

export const metadata: Metadata = { title: "Archivo" };

export default async function GalleryAdminPage() {
  const gallery = await editorGallery();

  return (
    <>
      <header className="cms-heading">
        <h1>Archivo</h1>
        <Link className="button button-fill" href="/admin/archivo/nueva">
          Nueva pieza
        </Link>
      </header>
      <ul className="cms-list">
        {gallery.map((item) => (
          <li key={item.slug}>
            <Link href={`/admin/archivo/${item.slug}`}>
              <strong>{item.title}</strong>
              <span>{item.published === false ? "Borrador" : "Visible"}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
