import type { AspectRatio, CategorySlug } from "@/types/portfolio";

export interface SeedCategory {
  slug: CategorySlug;
  name: string;
  tagline: string;
  description: string;
  sortOrder: number;
}

export interface SeedPhoto {
  categorySlug: CategorySlug;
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
}

export interface SeedReview {
  clientName: string;
  clientRole: string;
  categorySlug: CategorySlug;
  quote: string;
  rating: number;
  projectTitle: string;
  published: boolean;
  sortOrder: number;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    slug: "portrait",
    name: "Portrait",
    tagline: "Intimate character studies in chiaroscuro.",
    description:
      "Unrushed medium-format sittings where posture, gaze, and directional light strip away performance until only presence remains.",
    sortOrder: 1,
  },
  {
    slug: "wedding",
    name: "Wedding",
    tagline: "Heirloom monochrome cinema for modern vows.",
    description:
      "Architectural framing paired with fleeting emotion. Documenting ceremonies across continents like an archival art film.",
    sortOrder: 2,
  },
  {
    slug: "editorials",
    name: "Editorials",
    tagline: "High-fashion campaigns and sculptural silhouettes.",
    description:
      "Tailored commissions for fashion houses, cultural publications, and creative directors seeking stark monochrome authority.",
    sortOrder: 3,
  },
];

export const SEED_PHOTOS: SeedPhoto[] = [
  {
    categorySlug: "portrait",
    title: "Study in Quiet Obsidian",
    caption: "Single-source north window study exploring stillness and sculpted shadow.",
    imageUrl: "/seed/portrait-01.jpg",
    altText: "Dramatic monochrome studio close-up portrait in black wool turtleneck with sculpted side lighting",
    cameraSpec: "Hasselblad X2D 100C Â· 90mm f/2.5",
    location: "Lagos Studio",
    year: 2026,
    aspectRatio: "4/5",
    featured: true,
    sortOrder: 1,
  },
  {
    categorySlug: "portrait",
    title: "Concrete & Solitude",
    caption: "Architectural commission for an independent spatial designer.",
    imageUrl: "/seed/portrait-02.jpg",
    altText: "Black and white portrait beside brutalist concrete columns in tailored wool coat",
    cameraSpec: "Leica M11 Monochrom Â· 50mm Summilux",
    location: "London",
    year: 2026,
    aspectRatio: "4/5",
    featured: false,
    sortOrder: 2,
  },
  {
    categorySlug: "portrait",
    title: "Veil of Shadow",
    caption: "Lace shadow projection printed in deep silver-gelatin contrast.",
    imageUrl: "/seed/portrait-03.jpg",
    altText: "Intimate black and white portrait with delicate lace shadow falling across cheekbone",
    cameraSpec: "Hasselblad X2D 100C Â· 80mm f/1.9",
    location: "Paris",
    year: 2025,
    aspectRatio: "3/4",
    featured: true,
    sortOrder: 3,
  },
  {
    categorySlug: "portrait",
    title: "Between Movements",
    caption: "Captured in the half-second inhale before rehearsal resumed.",
    imageUrl: "/seed/portrait-04.jpg",
    altText: "Backlit black and white portrait of a dancer standing in an empty loft studio",
    cameraSpec: "Leica M11 Monochrom Â· 35mm APO",
    location: "Lagos",
    year: 2026,
    aspectRatio: "4/5",
    featured: false,
    sortOrder: 4,
  },
  {
    categorySlug: "wedding",
    title: "Descent in Silk",
    caption: "Wind caught three meters of organza across the limestone steps.",
    imageUrl: "/seed/wedding-01.jpg",
    altText: "Monochrome wedding photograph of bride descending stone courtyard stairs with sweeping veil",
    cameraSpec: "Leica M11 Monochrom Â· 35mm Summilux",
    location: "Lake Como",
    year: 2026,
    aspectRatio: "4/5",
    featured: true,
    sortOrder: 1,
  },
  {
    categorySlug: "wedding",
    title: "After the Vows",
    caption: "Two minutes away from the crowd, just as twilight settled.",
    imageUrl: "/seed/wedding-02.jpg",
    altText: "Intimate black and white portrait of bride and groom resting foreheads together at dusk",
    cameraSpec: "Hasselblad X2D 100C Â· 55mm f/2.5",
    location: "Lisbon",
    year: 2026,
    aspectRatio: "4/5",
    featured: false,
    sortOrder: 2,
  },
  {
    categorySlug: "wedding",
    title: "Chandelier Waltz",
    caption: "Slow-shutter reception choreography beneath crystal light trails.",
    imageUrl: "/seed/wedding-03.jpg",
    altText: "Wide black and white wedding reception frame of couple dancing beneath chandelier trails",
    cameraSpec: "Leica SL3 Â· 28mm f/2 Â· 1/15s",
    location: "London",
    year: 2025,
    aspectRatio: "16/10",
    featured: true,
    sortOrder: 3,
  },
  {
    categorySlug: "wedding",
    title: "Silk Cuff & Gold",
    caption: "Minimalist ceremony detail studies in crisp tonal separation.",
    imageUrl: "/seed/wedding-04.jpg",
    altText: "Close black and white wedding detail of intertwined hands, silk cuff, and tailored lapel",
    cameraSpec: "Hasselblad X2D 100C Â· 90mm Macro",
    location: "Abuja",
    year: 2026,
    aspectRatio: "3/4",
    featured: false,
    sortOrder: 4,
  },
  {
    categorySlug: "editorials",
    title: "Rain on Rue Saint-HonorÃ©",
    caption: "Autumn/Winter outerwear study shot during morning drizzle.",
    imageUrl: "/seed/editorial-01.jpg",
    altText: "High-fashion black and white editorial of model in oversized black trench coat on wet cobblestones",
    cameraSpec: "Leica M11 Monochrom Â· 50mm f/1.4",
    location: "Paris",
    year: 2026,
    aspectRatio: "4/5",
    featured: true,
    sortOrder: 1,
  },
  {
    categorySlug: "editorials",
    title: "Alabaster Plinth No. 04",
    caption: "Monochrome couture study balancing architectural stillness and drape.",
    imageUrl: "/seed/editorial-02.jpg",
    altText: "Studio black and white fashion editorial of model seated on plinth in white silk gown",
    cameraSpec: "Hasselblad X2D 100C Â· 80mm f/1.9",
    location: "Milan",
    year: 2026,
    aspectRatio: "4/5",
    featured: true,
    sortOrder: 2,
  },
  {
    categorySlug: "editorials",
    title: "Slit-Beam Silhouette",
    caption: "Hard theatrical gobo cut across an unlit darkroom cyclorama.",
    imageUrl: "/seed/editorial-03.jpg",
    altText: "Avant-garde monochrome fashion profile illuminated by narrow beam of studio light",
    cameraSpec: "Hasselblad X2D 100C Â· 90mm f/2.5",
    location: "London",
    year: 2025,
    aspectRatio: "2/3",
    featured: false,
    sortOrder: 3,
  },
  {
    categorySlug: "editorials",
    title: "Skyline Pleats",
    caption: "Closing lookbook frame captured at blue hour above the city.",
    imageUrl: "/seed/editorial-04.jpg",
    altText: "Wide black and white rooftop fashion editorial with flowing pleated garment at twilight",
    cameraSpec: "Leica SL3 Â· 35mm APO",
    location: "Lagos",
    year: 2026,
    aspectRatio: "16/10",
    featured: false,
    sortOrder: 4,
  },
];

export const SEED_REVIEWS: SeedReview[] = [
  {
    clientName: "Amara & Tunde Okafor",
    clientRole: "Destination Wedding Clients",
    categorySlug: "wedding",
    quote:
      "Every frame looks like a still from an archival cinema reel. Saffy moved through our ceremony quietly, yet caught glances even we didn't realize happened.",
    rating: 5,
    projectTitle: "Villa Balbiano Ceremony, Lake Como",
    published: true,
    sortOrder: 1,
  },
  {
    clientName: "Camille Laurent",
    clientRole: "Creative Director, Maison VerriÃ¨re",
    categorySlug: "editorials",
    quote:
      "Saffy understands fabric weight, shadow architecture, and pacing better than any monograph photographer we have commissioned in five seasons.",
    rating: 5,
    projectTitle: "Autumn/Winter Monochrome Lookbook",
    published: true,
    sortOrder: 2,
  },
  {
    clientName: "Dr. Kemi Adeyemi",
    clientRole: "Architect & Monograph Subject",
    categorySlug: "portrait",
    quote:
      "I walked into the studio nervous about sitting for portraits. Fifteen minutes in, the lighting and calm direction made the camera disappear completely.",
    rating: 5,
    projectTitle: "Founder Portrait Series, Lagos",
    published: true,
    sortOrder: 3,
  },
  {
    clientName: "Elena & Marcus Vance",
    clientRole: "London Townhouse Wedding",
    categorySlug: "wedding",
    quote:
      "Seeing our gallery in stark black and white stripped away every trend and left pure emotion. Our prints hang like museum pieces.",
    rating: 5,
    projectTitle: "Marylebone Winter Vows",
    published: true,
    sortOrder: 4,
  },
];
