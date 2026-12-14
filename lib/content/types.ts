export type Collection = {
  slug: string;
  name: string;
  summary: string;
  imageUrl: string;
  imageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  sortOrder: number;
  published?: boolean;
  finishesEnabled?: boolean;
};

export type KitchenModel = {
  slug: string;
  collectionSlug: string;
  name: string;
  summary: string;
  headline: string;
  imageUrl: string;
  imageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  sortOrder: number;
  published?: boolean;
};

export type ModelImage = {
  modelSlug: string;
  imageUrl: string;
  imageAlt?: string;
  sortOrder: number;
};

export type EditorAccount = {
  email: string;
  role: "admin" | "editor" | "viewer";
  active: boolean;
  createdAt: string;
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  imageUrl: string | null;
  imageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  location: string | null;
  sortOrder: number;
  published?: boolean;
};

export type GalleryItem = {
  slug: string;
  title: string;
  imageUrl: string;
  imageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  collectionSlug: string | null;
  sortOrder: number;
  published?: boolean;
};

export type FinishRecord = {
  id: string;
  collectionSlug: string;
  modelSlug: string;
  tipo: string;
  name: string;
  level: string;
  code: string;
  reference: string;
  alto: string;
  ancho: string;
  grosor: string;
  imageUrl: string;
  sortOrder: number;
  published?: boolean;
};

export type LeadStatus = "new" | "contacted" | "qualified" | "closed";

export type LeadRecord = {
  id: string;
  name: string;
  email: string;
  projectType: string;
  roleDetail?: string;
  region?: string;
  message: string;
  createdAt: string;
  status: LeadStatus;
};

export type Atelier = {
  company: string;
  addressLine1: string;
  addressLine2: string;
  phone: string;
  phoneHref: string;
  emailEurope: string;
  emailLatam: string;
  tagline: string;
  seoTitle?: string;
  seoDescription?: string;
  shareImage?: string;
};

export type SortableKind = "collections" | "models" | "gallery" | "projects";

export type LeadInput = {
  name: string;
  email: string;
  projectType: string;
  roleDetail?: string;
  region?: string;
  message: string;
};

export type ContentRepository = {
  listCollections(): Promise<Collection[]>;
  getCollection(slug: string): Promise<Collection | null>;
  listModels(collectionSlug?: string): Promise<KitchenModel[]>;
  listProjects(): Promise<Project[]>;
  listGallery(): Promise<GalleryItem[]>;
  getAtelier(): Promise<Atelier>;
  listFinishes(collectionSlug: string): Promise<FinishRecord[]>;
  createLead(input: LeadInput): Promise<void>;
};
