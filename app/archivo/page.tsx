import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { listGallery } from "@/lib/content";

export const metadata: Metadata = { title: "Archivo" };

export default async function ArchivePage() {
  const gallery = await listGallery();

  return (
    <main>
      <section className="interior tight">
        <p className="eyebrow">Basque Wood / Archivo</p>
        <h1 className="display">Archivo</h1>
        <p className="lede">Materiales, colecciones y detalles del oficio.</p>
      </section>
      <section className="mosaic">
        {gallery.map((item, index) => (
          <figure
            key={item.slug}
            className={index < 6 ? `mosaic-slot mosaic-slot-${index + 1}` : "mosaic-rest"}
          >
            <Image src={item.imageUrl} alt={item.title} width={900} height={640} />
            <figcaption>{item.title}</figcaption>
          </figure>
        ))}
      </section>
      <section className="closing">
        <h2>Tu forma de vivir, nuestro punto de partida.</h2>
        <Link className="button button-dark" href="/contacto">
          Hablemos de tu proyecto →
        </Link>
      </section>
    </main>
  );
}
