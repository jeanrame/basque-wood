export type Collection = {
  slug: string;
  name: string;
  summary: string;
  imageUrl: string;
  sortOrder: number;
};

export type KitchenModel = {
  slug: string;
  collectionSlug: string;
  name: string;
  summary: string;
  headline: string;
  imageUrl: string;
  sortOrder: number;
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  imageUrl: string | null;
  location: string | null;
  sortOrder: number;
};

export type GalleryItem = {
  slug: string;
  title: string;
  imageUrl: string;
  collectionSlug: string | null;
  sortOrder: number;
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
};

export type LeadInput = {
  name: string;
  email: string;
  projectType: string;
  message: string;
};

export type ContentRepository = {
  listCollections(): Promise<Collection[]>;
  getCollection(slug: string): Promise<Collection | null>;
  listModels(collectionSlug?: string): Promise<KitchenModel[]>;
  listProjects(): Promise<Project[]>;
  listGallery(): Promise<GalleryItem[]>;
  getAtelier(): Promise<Atelier>;
  createLead(input: LeadInput): Promise<void>;
};
