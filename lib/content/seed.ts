import type { Atelier, Collection, GalleryItem, KitchenModel } from "@/lib/content/types";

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

const insignia = "/images/collection-insignia.jpg";
const esenciales = "/images/collection-esenciales.jpg";
const clasicas = "/images/collection-clasicas.jpg";

export const models: KitchenModel[] = [
  {
    slug: "zura",
    collectionSlug: "insignia",
    name: "Zura",
    summary: "La madera y su historia como protagonistas.",
    headline: "Donde la madera cobra vida y el diseño trasciende el tiempo.",
    imageUrl: insignia,
    sortOrder: 1,
  },
  {
    slug: "arima",
    collectionSlug: "insignia",
    name: "Arima",
    summary: "Modelo de la colección Insignia.",
    headline: "",
    imageUrl: insignia,
    sortOrder: 2,
  },
  {
    slug: "ferro",
    collectionSlug: "insignia",
    name: "Ferro",
    summary: "Modelo de la colección Insignia.",
    headline: "",
    imageUrl: insignia,
    sortOrder: 3,
  },
  {
    slug: "oreka",
    collectionSlug: "insignia",
    name: "Oreka",
    summary: "Modelo de la colección Insignia.",
    headline: "",
    imageUrl: insignia,
    sortOrder: 4,
  },
  {
    slug: "ondas",
    collectionSlug: "insignia",
    name: "Ondas",
    summary: "Modelo de la colección Insignia.",
    headline: "",
    imageUrl: insignia,
    sortOrder: 5,
  },
  {
    slug: "aran",
    collectionSlug: "insignia",
    name: "Arán",
    summary: "Modelo de la colección Insignia.",
    headline: "",
    imageUrl: insignia,
    sortOrder: 6,
  },
  {
    slug: "nemi",
    collectionSlug: "esenciales",
    name: "Nemi",
    summary: "Modelo de la colección Esenciales.",
    headline: "",
    imageUrl: esenciales,
    sortOrder: 1,
  },
  {
    slug: "addi",
    collectionSlug: "esenciales",
    name: "Addi",
    summary: "Modelo de la colección Esenciales.",
    headline: "",
    imageUrl: esenciales,
    sortOrder: 2,
  },
  {
    slug: "lua",
    collectionSlug: "clasicas",
    name: "Lua",
    summary: "Modelo de la colección Clásicas.",
    headline: "",
    imageUrl: clasicas,
    sortOrder: 1,
  },
  {
    slug: "siena",
    collectionSlug: "clasicas",
    name: "Siena",
    summary: "Modelo de la colección Clásicas.",
    headline: "",
    imageUrl: clasicas,
    sortOrder: 2,
  },
  {
    slug: "alma",
    collectionSlug: "clasicas",
    name: "Alma",
    summary: "Modelo de la colección Clásicas.",
    headline: "",
    imageUrl: clasicas,
    sortOrder: 3,
  },
  {
    slug: "naroa",
    collectionSlug: "clasicas",
    name: "Naroa",
    summary: "Modelo de la colección Clásicas.",
    headline: "",
    imageUrl: clasicas,
    sortOrder: 4,
  },
];

export const gallery: GalleryItem[] = [
  { slug: "insignia", title: "Insignia", imageUrl: insignia, collectionSlug: "insignia", sortOrder: 1 },
  { slug: "madera-natural", title: "Madera natural", imageUrl: "/images/material-wood.jpg", collectionSlug: null, sortOrder: 2 },
  { slug: "esenciales", title: "Esenciales", imageUrl: esenciales, collectionSlug: "esenciales", sortOrder: 3 },
  { slug: "lacas", title: "Lacas tacto seda", imageUrl: "/images/material-lacquer.jpg", collectionSlug: null, sortOrder: 4 },
  { slug: "oficio", title: "Oficio", imageUrl: "/images/philosophy-wood.jpg", collectionSlug: null, sortOrder: 5 },
  { slug: "clasicas", title: "Clásicas", imageUrl: clasicas, collectionSlug: "clasicas", sortOrder: 6 },
  { slug: "recuperadas", title: "Maderas recuperadas", imageUrl: "/images/material-reclaimed.jpg", collectionSlug: null, sortOrder: 7 },
  { slug: "laton", title: "Latón patinado", imageUrl: "/images/material-brass.jpg", collectionSlug: null, sortOrder: 8 },
];
