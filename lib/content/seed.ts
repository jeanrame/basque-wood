import type { Atelier, Collection, KitchenModel } from "@/lib/content/types";

export const atelier: Atelier = {
  company: "BASQUE WOOD & Design S.L.",
  addressLine1: "Ctra. Ansoáin, 17",
  addressLine2: "Ansoáin, 31013 Navarra, España",
  phone: "+34 948 468541",
  phoneHref: "tel:+34948468541",
  emailEurope: "proyectos@basquewood.eu",
  emailLatam: "latam@basquewood.eu",
  tagline:
    "Cocinas de madera a medida desde el corazón del País Vasco y Navarra. Diseño contemporáneo y oficio artesanal.",
};

export const collections: Collection[] = [
  {
    slug: "insignia",
    name: "Insignia",
    summary: "Cocinas de autor en madera maciza, latón y relieves artesanales.",
    imageUrl: "/images/collection-insignia.jpg",
    sortOrder: 1,
  },
  {
    slug: "esenciales",
    name: "Esenciales",
    summary: "Mobiliario de cocina minimalista de líneas puras y sistema gola.",
    imageUrl: "/images/collection-esenciales.jpg",
    sortOrder: 2,
  },
  {
    slug: "clasicas",
    name: "Clásicas",
    summary: "Cocinas enmarcadas que reinterpretan la carpintería tradicional.",
    imageUrl: "/images/collection-clasicas.jpg",
    sortOrder: 3,
  },
];

export const models: KitchenModel[] = [
  { slug: "zura", collectionSlug: "insignia", name: "Zura", sortOrder: 1 },
  { slug: "arima", collectionSlug: "insignia", name: "Arima", sortOrder: 2 },
  { slug: "ferro", collectionSlug: "insignia", name: "Ferro", sortOrder: 3 },
  { slug: "oreka", collectionSlug: "insignia", name: "Oreka", sortOrder: 4 },
  { slug: "ondas", collectionSlug: "insignia", name: "Ondas", sortOrder: 5 },
  { slug: "aran", collectionSlug: "insignia", name: "Arán", sortOrder: 6 },
  { slug: "nemi", collectionSlug: "esenciales", name: "Nemi", sortOrder: 1 },
  { slug: "addi", collectionSlug: "esenciales", name: "Addi", sortOrder: 2 },
  { slug: "lua", collectionSlug: "clasicas", name: "Lua", sortOrder: 1 },
  { slug: "siena", collectionSlug: "clasicas", name: "Siena", sortOrder: 2 },
  { slug: "alma", collectionSlug: "clasicas", name: "Alma", sortOrder: 3 },
  { slug: "naroa", collectionSlug: "clasicas", name: "Naroa", sortOrder: 4 },
];
