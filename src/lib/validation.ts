import { z } from "zod";

/**
 * Normalizes user text: control characters become spaces, then trims.
 * Output escaping is React's job; "<" and ">" are deliberately kept so ordinary text
 * ("I <3 this shoot") is not silently altered. Never render stored text as raw HTML.
 */
export function sanitizePlainText(input: string): string {
  return input.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
}

export const categorySlugSchema = z.enum(["portrait", "wedding", "editorials"]);

export const aspectRatioSchema = z.enum(["4/5", "3/4", "1/1", "16/10", "2/3"]);

export const bookingStatusSchema = z.enum(["new", "reviewing", "confirmed", "archived"]);

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid studio email address.").max(160),
  // Length rules apply when the admin password is set (see db/admin.ts), not at sign-in.
  password: z.string().min(1, "Enter your password.").max(128),
});

export const createPhotoSchema = z.object({
  categorySlug: categorySlugSchema,
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(120, "Title must be under 120 characters.")
    .transform(sanitizePlainText),
  caption: z
    .string()
    .trim()
    .max(400, "Caption must be under 400 characters.")
    .optional()
    .default("")
    .transform(sanitizePlainText),
  altText: z
    .string()
    .trim()
    .min(4, "Descriptive alt text is required for accessibility.")
    .max(240, "Alt text must be under 240 characters.")
    .transform(sanitizePlainText),
  cameraSpec: z
    .string()
    .trim()
    .max(120)
    .optional()
    .default("")
    .transform(sanitizePlainText),
  location: z
    .string()
    .trim()
    .max(120)
    .optional()
    .default("")
    .transform(sanitizePlainText),
  year: z.coerce.number().int().min(1990).max(2035).optional().default(2026),
  aspectRatio: aspectRatioSchema.optional().default("4/5"),
  featured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
});

export const updatePhotoSchema = z
  .object({
    categorySlug: categorySlugSchema.optional(),
    title: z.string().trim().min(2).max(120).transform(sanitizePlainText).optional(),
    caption: z.string().trim().max(400).transform(sanitizePlainText).optional(),
    altText: z.string().trim().min(4).max(240).transform(sanitizePlainText).optional(),
    cameraSpec: z.string().trim().max(120).transform(sanitizePlainText).optional(),
    location: z.string().trim().max(120).transform(sanitizePlainText).optional(),
    year: z.coerce.number().int().min(1990).max(2035).optional(),
    aspectRatio: aspectRatioSchema.optional(),
    featured: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
    deckOrder: z.coerce.number().int().min(0).max(9999).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

export const createBookingSchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(2, "Please provide your full name.")
    .max(100)
    .transform(sanitizePlainText),
  clientEmail: z.string().trim().email("Please enter a valid email address.").max(160),
  clientPhone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default("")
    .transform(sanitizePlainText),
  categorySlug: categorySlugSchema,
  preferredDate: z
    .string()
    .trim()
    .max(40)
    .optional()
    .default("")
    .transform(sanitizePlainText),
  location: z
    .string()
    .trim()
    .max(140)
    .optional()
    .default("")
    .transform(sanitizePlainText),
  budgetTier: z
    .string()
    .trim()
    .max(100)
    .optional()
    .default("")
    .transform(sanitizePlainText),
  message: z
    .string()
    .trim()
    .min(12, "Tell us a little about your vision (at least 12 characters).")
    .max(2000, "Message must be under 2000 characters.")
    .transform(sanitizePlainText),
  /** Honeypot: hidden from people, filled by bots. Handled in the route; never stored. */
  website: z.string().max(200).optional().default(""),
});

export const updateBookingSchema = z.object({
  status: bookingStatusSchema,
});

export const createReviewSchema = z.object({
  clientName: z.string().trim().min(2).max(100).transform(sanitizePlainText),
  clientRole: z.string().trim().min(2).max(120).transform(sanitizePlainText),
  categorySlug: categorySlugSchema,
  quote: z.string().trim().min(12).max(800).transform(sanitizePlainText),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  projectTitle: z.string().trim().max(140).optional().default("").transform(sanitizePlainText),
  published: z.boolean().optional().default(true),
});

export const updateReviewSchema = z
  .object({
    published: z.boolean().optional(),
    sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
    quote: z.string().trim().min(12).max(800).transform(sanitizePlainText).optional(),
    clientName: z.string().trim().min(2).max(100).transform(sanitizePlainText).optional(),
    clientRole: z.string().trim().min(2).max(120).transform(sanitizePlainText).optional(),
    categorySlug: categorySlugSchema.optional(),
    rating: z.coerce.number().int().min(1).max(5).optional(),
    projectTitle: z.string().trim().max(140).transform(sanitizePlainText).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  });
