import { copy } from "@/lib/i18n/copy";

export type PhilosophyBlock = {
  title: string;
  titleEu: string;
  text: string;
  textEu: string;
};

export type PhilosophyMaterial = {
  name: string;
  nameEu: string;
  text: string;
  textEu: string;
  imageUrl: string;
};

export type PhilosophyPage = {
  line1: string;
  line1Eu: string;
  line2: string;
  line2Eu: string;
  lede: string;
  ledeEu: string;
  body: string;
  bodyEu: string;
  heroImageUrl: string;
  heroImageAlt: string;
  heroImageAltEu: string;
  principles: PhilosophyBlock[];
  matter: string;
  matterEu: string;
  textures: string;
  texturesEu: string;
  materialsLede: string;
  materialsLedeEu: string;
  materials: PhilosophyMaterial[];
  caption: string;
  captionEu: string;
  seoTitle: string;
  seoTitleEu: string;
  seoDescription: string;
  seoDescriptionEu: string;
};

const materialImages = [
  "/images/material-wood.jpg",
  "/images/material-lacquer.jpg",
  "/images/material-reclaimed.jpg",
  "/images/material-brass.jpg",
  "/images/material-aluminium.jpg",
];

function textOf(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function orDefault(value: unknown, fallback: string) {
  const text = textOf(value);
  return text || fallback;
}

export function defaultPhilosophy(): PhilosophyPage {
  const es = copy("es").philosophy;
  const eu = copy("eu").philosophy;
  return {
    line1: es.line1,
    line1Eu: eu.line1,
    line2: es.line2,
    line2Eu: eu.line2,
    lede: es.lede,
    ledeEu: eu.lede,
    body: es.body,
    bodyEu: eu.body,
    heroImageUrl: "/images/philosophy-wood.jpg",
    heroImageAlt: es.woodAlt,
    heroImageAltEu: eu.woodAlt,
    principles: [1, 2, 3].map((number) => {
      const title = `p${number}title` as "p1title" | "p2title" | "p3title";
      const text = `p${number}` as "p1" | "p2" | "p3";
      return { title: es[title], titleEu: eu[title], text: es[text], textEu: eu[text] };
    }),
    matter: es.matter,
    matterEu: eu.matter,
    textures: es.textures,
    texturesEu: eu.textures,
    materialsLede: es.materialsLede,
    materialsLedeEu: eu.materialsLede,
    materials: [1, 2, 3, 4, 5].map((number) => {
      const name = `m${number}` as "m1" | "m2" | "m3" | "m4" | "m5";
      const text = `m${number}text` as "m1text" | "m2text" | "m3text" | "m4text" | "m5text";
      return {
        name: es[name],
        nameEu: eu[name],
        text: es[text],
        textEu: eu[text],
        imageUrl: materialImages[number - 1],
      };
    }),
    caption: es.caption,
    captionEu: eu.caption,
    seoTitle: es.title,
    seoTitleEu: eu.title,
    seoDescription: es.description,
    seoDescriptionEu: eu.description,
  };
}

export function mergePhilosophy(stored: unknown): PhilosophyPage {
  const base = defaultPhilosophy();
  if (!stored || typeof stored !== "object") return base;
  const row = stored as Record<string, unknown>;
  const principles = Array.isArray(row.principles) ? row.principles : [];
  const materials = Array.isArray(row.materials) ? row.materials : [];
  return {
    line1: orDefault(row.line1, base.line1),
    line1Eu: orDefault(row.line1Eu, base.line1Eu),
    line2: orDefault(row.line2, base.line2),
    line2Eu: orDefault(row.line2Eu, base.line2Eu),
    lede: orDefault(row.lede, base.lede),
    ledeEu: orDefault(row.ledeEu, base.ledeEu),
    body: orDefault(row.body, base.body),
    bodyEu: orDefault(row.bodyEu, base.bodyEu),
    heroImageUrl: orDefault(row.heroImageUrl, base.heroImageUrl),
    heroImageAlt: orDefault(row.heroImageAlt, base.heroImageAlt),
    heroImageAltEu: orDefault(row.heroImageAltEu, base.heroImageAltEu),
    principles: base.principles.map((item, index) => {
      const saved = principles[index];
      if (!saved || typeof saved !== "object") return item;
      const block = saved as Record<string, unknown>;
      return {
        title: orDefault(block.title, item.title),
        titleEu: orDefault(block.titleEu, item.titleEu),
        text: orDefault(block.text, item.text),
        textEu: orDefault(block.textEu, item.textEu),
      };
    }),
    matter: orDefault(row.matter, base.matter),
    matterEu: orDefault(row.matterEu, base.matterEu),
    textures: orDefault(row.textures, base.textures),
    texturesEu: orDefault(row.texturesEu, base.texturesEu),
    materialsLede: orDefault(row.materialsLede, base.materialsLede),
    materialsLedeEu: orDefault(row.materialsLedeEu, base.materialsLedeEu),
    materials: base.materials.map((item, index) => {
      const saved = materials[index];
      if (!saved || typeof saved !== "object") return item;
      const block = saved as Record<string, unknown>;
      return {
        name: orDefault(block.name, item.name),
        nameEu: orDefault(block.nameEu, item.nameEu),
        text: orDefault(block.text, item.text),
        textEu: orDefault(block.textEu, item.textEu),
        imageUrl: orDefault(block.imageUrl, item.imageUrl),
      };
    }),
    caption: orDefault(row.caption, base.caption),
    captionEu: orDefault(row.captionEu, base.captionEu),
    seoTitle: orDefault(row.seoTitle, base.seoTitle),
    seoTitleEu: orDefault(row.seoTitleEu, base.seoTitleEu),
    seoDescription: orDefault(row.seoDescription, base.seoDescription),
    seoDescriptionEu: orDefault(row.seoDescriptionEu, base.seoDescriptionEu),
  };
}
