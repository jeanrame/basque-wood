import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { atelier, collections, gallery, models } from "@/lib/content/seed";
import type {
  Atelier,
  Collection,
  FinishRecord,
  GalleryItem,
  KitchenModel,
  LeadRecord,
  LeadStatus,
  ModelImage,
  Project,
} from "@/lib/content/types";

export type LocalStore = {
  collections: Collection[];
  models: KitchenModel[];
  projects: Project[];
  gallery: GalleryItem[];
  atelier: Atelier;
  modelImages: ModelImage[];
  finishes: FinishRecord[];
  philosophy?: unknown;
  philosophyEnabled?: boolean;
};

const storePath = path.join(process.cwd(), "data", "cms-content.json");
const leadsPath = path.join(process.cwd(), "data", "leads.jsonl");

function seedStore(): LocalStore {
  return {
    collections: collections.map((item) => ({ ...item, published: true })),
    models: models.map((item) => ({ ...item, published: true })),
    projects: [],
    gallery: gallery.map((item) => ({ ...item, published: true })),
    atelier: { ...atelier },
    modelImages: [],
    finishes: [],
  };
}

function keepAlt<T extends { slug: string; imageAlt?: string }>(saved: T[], seeded: T[]) {
  const alts = new Map(seeded.map((item) => [item.slug, item.imageAlt]));
  return saved.map((item) => ({
    ...item,
    imageAlt: item.imageAlt?.trim() || alts.get(item.slug) || "",
  }));
}

export async function readLocalStore(): Promise<LocalStore> {
  const seed = seedStore();
  try {
    const parsed = JSON.parse(await readFile(storePath, "utf8")) as Partial<LocalStore>;
    return {
      collections: keepAlt(
        Array.isArray(parsed.collections) ? parsed.collections : seed.collections,
        seed.collections,
      ),
      models: keepAlt(Array.isArray(parsed.models) ? parsed.models : seed.models, seed.models),
      projects: keepAlt(Array.isArray(parsed.projects) ? parsed.projects : seed.projects, seed.projects),
      gallery: keepAlt(Array.isArray(parsed.gallery) ? parsed.gallery : seed.gallery, seed.gallery),
      atelier: parsed.atelier?.company ? parsed.atelier : seed.atelier,
      modelImages: Array.isArray(parsed.modelImages) ? parsed.modelImages : [],
      finishes: Array.isArray(parsed.finishes) ? parsed.finishes : [],
      philosophy: parsed.philosophy,
      philosophyEnabled: parsed.philosophyEnabled,
    };
  } catch {
    return seed;
  }
}

export async function writeLocalStore(store: LocalStore) {
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

const leadStatuses = new Set<LeadStatus>(["new", "contacted", "qualified", "closed"]);

function asStatus(value: unknown): LeadStatus {
  return typeof value === "string" && leadStatuses.has(value as LeadStatus) ? (value as LeadStatus) : "new";
}

export async function readLocalLeads(): Promise<LeadRecord[]> {
  try {
    const raw = await readFile(leadsPath, "utf8");
    return raw
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .flatMap((line, index) => {
        try {
          const parsed = JSON.parse(line) as {
            name?: string;
            email?: string;
            projectType?: string;
            roleDetail?: string;
            region?: string;
            message?: string;
            createdAt?: string;
            status?: string;
          };
          if (!parsed.name || !parsed.email || !parsed.message) return [];
          const createdAt = parsed.createdAt ?? "";
          return [
            {
              id: `${createdAt}-${parsed.email}-${index}`,
              name: parsed.name,
              email: parsed.email,
              projectType: parsed.projectType ?? "",
              roleDetail: parsed.roleDetail ?? "",
              region: parsed.region ?? "",
              message: parsed.message,
              createdAt,
              status: asStatus(parsed.status),
            },
          ];
        } catch {
          return [];
        }
      })
      .reverse();
  } catch {
    return [];
  }
}

export async function updateLocalLeadStatus(id: string, status: LeadStatus) {
  let raw = "";
  try {
    raw = await readFile(leadsPath, "utf8");
  } catch {
    return;
  }
  const lines = raw.split("\n");
  let index = 0;
  const next = lines.map((line) => {
    if (!line.trim()) return line;
    const currentIndex = index;
    index += 1;
    try {
      const parsed = JSON.parse(line) as { email?: string; createdAt?: string; message?: string };
      const leadId = `${parsed.createdAt ?? ""}-${parsed.email}-${currentIndex}`;
      if (leadId !== id) return line;
      return JSON.stringify({ ...JSON.parse(line), status });
    } catch {
      return line;
    }
  });
  await writeFile(leadsPath, next.join("\n"), "utf8");
}
