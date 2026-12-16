import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { mergePhilosophy } from "@/lib/content/philosophy";
import { readLocalStore } from "@/lib/content/local-store";
import type { ContentRepository, LeadInput } from "@/lib/content/types";

function byOrder<T extends { sortOrder: number }>(items: T[]) {
  return [...items].sort((a, b) => a.sortOrder - b.sortOrder);
}

function isPublic(item: { published?: boolean }) {
  return item.published !== false;
}

export function createLocalRepository(): ContentRepository {
  return {
    async listCollections() {
      const store = await readLocalStore();
      return byOrder(store.collections.filter(isPublic));
    },
    async getCollection(slug: string) {
      const store = await readLocalStore();
      return store.collections.find((collection) => collection.slug === slug && isPublic(collection)) ?? null;
    },
    async listModels(collectionSlug?: string) {
      const store = await readLocalStore();
      const scoped = store.models.filter(
        (model) => isPublic(model) && (!collectionSlug || model.collectionSlug === collectionSlug),
      );
      return byOrder(scoped);
    },
    async listProjects() {
      const store = await readLocalStore();
      return byOrder(store.projects.filter(isPublic));
    },
    async listGallery() {
      const store = await readLocalStore();
      return byOrder(store.gallery.filter(isPublic));
    },
    async getAtelier() {
      const store = await readLocalStore();
      return store.atelier;
    },
    async projectsEnabled() {
      const store = await readLocalStore();
      return store.atelier.projectsEnabled === true;
    },
    async philosophyEnabled() {
      const store = await readLocalStore();
      return store.philosophyEnabled !== false;
    },
    async getPhilosophy() {
      const store = await readLocalStore();
      return mergePhilosophy(store.philosophy);
    },
    async listFinishes(collectionSlug: string) {
      const store = await readLocalStore();
      return byOrder(
        store.finishes.filter((item) => item.collectionSlug === collectionSlug && isPublic(item)),
      );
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
