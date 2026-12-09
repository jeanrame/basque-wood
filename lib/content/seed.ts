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
    summary: "La expresión de nuestra identidad.",
    imageUrl: "/images/collection-insignia.jpg",
    imageAlt: "Cocina Insignia de Basque Wood, en madera clara, con isla y puertas acanaladas.",
    sortOrder: 1,
  },
  {
    slug: "esenciales",
    name: "Esenciales",
    summary: "Lo esencial encuentra su lugar.",
    imageUrl: "/images/collection-esenciales.jpg",
    imageAlt: "Cocina Esenciales de Basque Wood, de líneas simples y frente liso.",
    sortOrder: 2,
  },
  {
    slug: "clasicas",
    name: "Clásicas",
    summary: "Una mirada que permanece.",
    imageUrl: "/images/collection-clasicas.jpg",
    imageAlt: "Cocina Clásicas de Basque Wood, con marco de madera y composición tradicional.",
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

const modelAlt: Record<string, string> = {
  zura: "Cocina Zura de la colección Insignia, donde la madera es la protagonista.",
  arima: "Cocina Arima de la colección Insignia, fabricada a medida por Basque Wood.",
  ferro: "Cocina Ferro de la colección Insignia, con madera y detalle de ebanistería.",
  oreka: "Cocina Oreka de la colección Insignia, de proporción equilibrada.",
  ondas: "Cocina Ondas de la colección Insignia, con frente de ritmo vertical.",
  aran: "Cocina Arán de la colección Insignia, en madera natural.",
  nemi: "Cocina Nemi de la colección Esenciales, de líneas simples.",
  addi: "Cocina Addi de la colección Esenciales, pensada para el día a día.",
  lua: "Cocina Lua de la colección Clásicas, con marco de madera.",
  siena: "Cocina Siena de la colección Clásicas, de composición tradicional.",
  alma: "Cocina Alma de la colección Clásicas, hecha a medida.",
  naroa: "Cocina Naroa de la colección Clásicas, en madera cálida.",
};

for (const model of models) {
  model.imageAlt = modelAlt[model.slug] ?? `Cocina ${model.name} de Basque Wood.`;
}

export const gallery: GalleryItem[] = [
  { slug: "insignia", title: "Insignia", imageUrl: insignia, imageAlt: "Cocina de la colección Insignia, con isla de madera y frente acanalado.", collectionSlug: "insignia", sortOrder: 1 },
  { slug: "madera-natural", title: "Madera natural", imageUrl: "/images/material-wood.jpg", imageAlt: "Muestra de roble con veta natural, acabado de Basque Wood.", collectionSlug: null, sortOrder: 2 },
  { slug: "esenciales", title: "Esenciales", imageUrl: esenciales, imageAlt: "Cocina de la colección Esenciales, de líneas simples y frente liso.", collectionSlug: "esenciales", sortOrder: 3 },
  { slug: "lacas", title: "Lacas tacto seda", imageUrl: "/images/material-lacquer.jpg", imageAlt: "Muestra de laca tacto seda, acabado mate de Basque Wood.", collectionSlug: null, sortOrder: 4 },
  { slug: "oficio", title: "Oficio", imageUrl: "/images/philosophy-wood.jpg", imageAlt: "Detalle de ebanistería y ensamble en madera.", collectionSlug: null, sortOrder: 5 },
  { slug: "clasicas", title: "Clásicas", imageUrl: clasicas, imageAlt: "Cocina de la colección Clásicas, con marco de madera.", collectionSlug: "clasicas", sortOrder: 6 },
  { slug: "recuperadas", title: "Maderas recuperadas", imageUrl: "/images/material-reclaimed.jpg", imageAlt: "Madera recuperada con marcas del tiempo, restaurada para una cocina.", collectionSlug: null, sortOrder: 7 },
  { slug: "laton", title: "Latón patinado", imageUrl: "/images/material-brass.jpg", imageAlt: "Latón patinado a mano para islas y frentes de cocina.", collectionSlug: null, sortOrder: 8 },
];
