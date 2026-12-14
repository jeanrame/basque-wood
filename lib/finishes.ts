import { cache } from "react";
import type { FinishRecord } from "@/lib/content/types";

const CATALOG_URL = "https://hauka-catalogo-acabados.pages.dev/catalog-data.js";
const ASSET_ORIGIN = "https://hauka-catalogo-acabados.pages.dev/";

export type FinishRef = {
  code: string;
  name: string;
  alto: string;
  ancho: string;
  grosor: string;
  image: string | null;
};

export type FinishLevel = {
  level: string;
  label: string;
  refs: FinishRef[];
};

export type FinishOption = {
  name: string;
  tipo: string;
  levels: FinishLevel[];
};

type RawRef = {
  code?: string;
  name?: string;
  alto?: string;
  ancho?: string;
  grosor?: string;
  img?: string | null;
};

type RawModel = {
  acabados?: Record<string, { tipo?: string; niveles?: Record<string, RawRef[]> }>;
};

type RawCatalog = Record<string, Record<string, RawModel>>;

function catalogKey(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .trim();
}

function titleCase(value: string) {
  return value.toLowerCase().replace(/(^|[\s\-/])([a-zñáéíóú])/g, (_, lead: string, letter: string) => lead + letter.toUpperCase());
}

function imageUrl(path: string | null | undefined) {
  if (!path) return null;
  const url = path.startsWith("http") ? path : `${ASSET_ORIGIN}${path.replace(/^\//, "")}`;
  return /\.(jpe?g|png|webp)$/i.test(url) ? url : `${url}.jpg`;
}

function levelLabel(level: string) {
  return level === "0" ? "Cotiza con tu agente" : `N${level}`;
}

function optionsFromModel(model: RawModel | undefined): FinishOption[] {
  if (!model?.acabados) return [];
  const options: FinishOption[] = [];
  for (const [name, acabado] of Object.entries(model.acabados)) {
    const levels = Object.entries(acabado.niveles ?? {})
      .sort(([left], [right]) => Number(left) - Number(right))
      .map(([level, refs]) => {
        const seen = new Set<string>();
        const unique = (refs ?? []).filter((ref) => {
          const code = ref.code ?? "";
          if (!code || seen.has(code)) return false;
          seen.add(code);
          return true;
        });
        return {
          level,
          label: levelLabel(level),
          refs: unique.map((ref) => ({
            code: ref.code ?? "",
            name: titleCase(ref.name ?? ""),
            alto: ref.alto ?? "",
            ancho: ref.ancho ?? "",
            grosor: ref.grosor ?? "",
            image: imageUrl(ref.img),
          })),
        };
      })
      .filter((level) => level.refs.length > 0);
    if (!levels.length) continue;
    options.push({
      name: titleCase(name),
      tipo: (acabado.tipo || "Acabados").toUpperCase(),
      levels,
    });
  }
  return options;
}

function field(row: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    const value = row[key];
    if (value !== undefined && value !== null && String(value).trim() !== "") return String(value).trim();
  }
  return "";
}

function catalogFromRows(rows: Record<string, unknown>[]): RawCatalog {
  const catalog: RawCatalog = {};
  const seen = new Set<string>();
  for (const row of rows) {
    const collection = field(row, "COLECCIÓN", "COLECCION", "coleccion").toUpperCase();
    const modelName = field(row, "MODELO", "modelo", "Modelo").toUpperCase();
    const tipo = field(row, "TIPO", "tipo", "Tipo");
    const acabado = field(row, "ACABADO", "acabado", "Acabado").toUpperCase();
    const nivel = field(row, "NIVEL", "nivel", "Nivel").replace(/^n/i, "") || "1";
    const code = field(row, "CÓDIGO", "CODIGO", "codigo").toUpperCase();
    const name = field(row, "REFERENCIA", "referencia", "Referencia");
    if (!collection || !modelName || !acabado || !code) continue;
    const duplicate = `${collection}|${modelName}|${acabado}|${nivel}|${code}`;
    if (seen.has(duplicate)) continue;
    seen.add(duplicate);
    catalog[collection] ??= {};
    catalog[collection][modelName] ??= { acabados: {} };
    const model = catalog[collection][modelName];
    model.acabados ??= {};
    model.acabados[acabado] ??= { tipo, niveles: {} };
    model.acabados[acabado].niveles ??= {};
    model.acabados[acabado].niveles[nivel] ??= [];
    model.acabados[acabado].niveles[nivel].push({
      code,
      name,
      alto: field(row, "ALTO", "alto", "Alto"),
      ancho: field(row, "ANCHO", "ancho", "Ancho"),
      grosor: field(row, "GROSOR", "grosor", "Grosor"),
      img: `assets/cat/${code}`,
    });
  }
  return catalog;
}

async function catalogFromSupabase(): Promise<RawCatalog | null> {
  const url = process.env.CATALOG_SUPABASE_URL;
  const key = process.env.CATALOG_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; from < 5000; from += 1000) {
    const response = await fetch(`${url}/rest/v1/Hauka_2026_Colecciones?select=*`, {
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        Range: `${from}-${from + 999}`,
      },
      next: { revalidate: 3600 },
    });
    if (!response.ok) return null;
    const page = (await response.json()) as Record<string, unknown>[];
    rows.push(...page);
    if (page.length < 1000) break;
  }
  return rows.length ? catalogFromRows(rows) : null;
}

async function catalogFromFile(): Promise<RawCatalog> {
  const response = await fetch(CATALOG_URL, { next: { revalidate: 3600 } });
  if (!response.ok) return {};
  const text = await response.text();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) return {};
  return JSON.parse(text.slice(start, end + 1)) as RawCatalog;
}

export const loadFinishCatalog = cache(async (): Promise<RawCatalog> => {
  try {
    return (await catalogFromSupabase()) ?? (await catalogFromFile());
  } catch {
    try {
      return await catalogFromFile();
    } catch {
      return {};
    }
  }
});

export async function finishesForModel(name: string): Promise<FinishOption[]> {
  const catalog = await loadFinishCatalog();
  const wanted = catalogKey(name);
  for (const models of Object.values(catalog)) {
    for (const [modelName, model] of Object.entries(models)) {
      if (catalogKey(modelName) === wanted) return optionsFromModel(model);
    }
  }
  return [];
}

export const finishTypes = ["LAMINADOS", "LACAS", "RECHAPADOS", "VITRINAS"] as const;

function cloneOptions(options: FinishOption[]): FinishOption[] {
  return options.map((option) => ({
    ...option,
    levels: option.levels.map((level) => ({ ...level, refs: [...level.refs] })),
  }));
}

export function mergeFinishes(catalog: FinishOption[], extras: FinishRecord[]): FinishOption[] {
  const options = cloneOptions(catalog);
  for (const extra of extras) {
    if (extra.published === false) continue;
    const tipo = extra.tipo.trim().toUpperCase() || "OTROS";
    const name = extra.name.trim();
    let option = options.find((item) => item.tipo === tipo && catalogKey(item.name) === catalogKey(name));
    if (!option) {
      option = { name, tipo, levels: [] };
      options.push(option);
    }
    const level = extra.level.replace(/^n/i, "") || "1";
    let group = option.levels.find((item) => item.level === level);
    if (!group) {
      group = { level, label: levelLabel(level), refs: [] };
      option.levels.push(group);
      option.levels.sort((left, right) => Number(left.level) - Number(right.level));
    }
    if (group.refs.some((ref) => catalogKey(ref.code) === catalogKey(extra.code))) continue;
    group.refs.push({
      code: extra.code,
      name: extra.reference,
      alto: extra.alto,
      ancho: extra.ancho,
      grosor: extra.grosor,
      image: extra.imageUrl || null,
    });
  }
  return options;
}

export async function presentFinishes(enabled: boolean | undefined, modelName: string, extras: FinishRecord[]) {
  if (enabled === false) return [];
  return mergeFinishes(await finishesForModel(modelName), extras);
}
