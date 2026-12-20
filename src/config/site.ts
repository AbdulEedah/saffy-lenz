import type { CategorySlug } from "@/types/portfolio";

export const SITE_CONFIG = {
  brandName: "SAFFY",
  fullTitle: "SAFFY — Monochrome Portrait, Wedding & Editorial Atelier",
  tagline: "Sculpting silence, shadow, and human presence in silver and obsidian.",
  location: process.env.NEXT_PUBLIC_STUDIO_LOCATION ?? "Lagos / London / Worldwide",
  email: "bookings@saffy.photo",
  instagramHandle: "@saffy.atelier",
  copyrightYear: 2026,
} as const;

export const CATEGORY_META: Record<
  CategorySlug,
  { label: string; index: string; tagline: string; description: string }
> = {
  portrait: {
    label: "Portrait",
    index: "01",
    tagline: "Intimate character studies in chiaroscuro.",
    description:
      "Unrushed medium-format sittings where posture, gaze, and directional light strip away performance until only presence remains.",
  },
  wedding: {
    label: "Wedding",
    index: "02",
    tagline: "Heirloom monochrome cinema for modern vows.",
    description:
      "Architectural framing paired with fleeting emotion. Documenting ceremonies across continents like an archival art film.",
  },
  editorials: {
    label: "Editorials",
    index: "03",
    tagline: "High-fashion campaigns and sculptural silhouettes.",
    description:
      "Tailored commissions for fashion houses, cultural publications, and creative directors seeking stark monochrome authority.",
  },
};

export const BUDGET_TIERS = [
  "Editorial / Portrait Sitting",
  "Full-Day Wedding Monograph",
  "Multi-Day Destination Commission",
  "Brand Campaign / Lookbook",
] as const;

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
