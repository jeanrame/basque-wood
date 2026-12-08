import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { atelier, collections, gallery, models } from "@/lib/content/seed";
import type {
  Collection,
  ContentRepository,
  KitchenModel,
  LeadInput,
} from "@/lib/content/types";

function byOrder<T extends { sortOrder: number }>(items: T[]) {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
}

export function createLocalRepository(): ContentRepository {
  return {
    async listCollections() {
      return byOrder(collections);
    },
    async getCollection(slug: string) {
      return collections.find((collection) => collection.slug === slug) ?? null;
    },
    async listModels(collectionSlug?: string) {
      const scoped = collectionSlug
        ? models.filter((model) => model.collectionSlug === collectionSlug)
        : models;
      return byOrder(scoped);
    },
    async listProjects() {
      return [];
    },
    async listGallery() {
      return byOrder(gallery);
    },
    async getAtelier() {
      return atelier;
    },
    async createLead(input: LeadInput) {
      const file = path.join(process.cwd(), "data", "leads.jsonl");
      await mkdir(path.dirname(file), { recursive: true });
      await appendFile(
        file,
        `${JSON.stringify({ ...input, createdAt: new Date().toISOString() })}\n`,
        "utf8",
      );
    },
  };
}

export type { Collection, KitchenModel };
