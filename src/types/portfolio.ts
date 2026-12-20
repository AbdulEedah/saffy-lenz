export type CategorySlug = "portrait" | "wedding" | "editorials";

export type AspectRatio = "4/5" | "3/4" | "1/1" | "16/10" | "2/3";

export type BookingStatus = "new" | "reviewing" | "confirmed" | "archived";

export interface Category {
  id: number;
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  sortOrder: number;
}

export interface Photo {
  id: number;
  categoryId: number;
  categorySlug: CategorySlug;
  categoryName: string;
  title: string;
  caption: string;
  imageUrl: string;
  altText: string;
  cameraSpec: string;
  location: string;
  year: number;
  aspectRatio: AspectRatio;
  featured: boolean;
  sortOrder: number;
  /** Position in the Darkroom Deck (lower comes first). Only used for featured plates. */
  deckOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: number;
  clientName: string;
  clientRole: string;
  categorySlug: CategorySlug;
  quote: string;
  rating: number;
  projectTitle: string;
  published: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface Booking {
  id: number;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  categorySlug: CategorySlug;
  preferredDate: string;
  location: string;
  budgetTier: string;
  message: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSession {
  userId: number;
  email: string;
  role: "admin";
}
