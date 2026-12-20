import type { Photo } from "@/types/portfolio";

/**
 * The featured plates in the order the live site uses them: the admin's Deck order first, ties keep the
 * gallery order. Shared by the site and the admin so labels like "Hero lead" always match what visitors see.
 */
export function orderDeck<T extends Pick<Photo, "featured" | "deckOrder">>(photos: readonly T[]): T[] {
  return photos
    .filter((p) => p.featured)
    .map((p, index) => ({ p, index }))
    .sort((a, b) => a.p.deckOrder - b.p.deckOrder || a.index - b.index)
    .map(({ p }) => p);
}

/** Plain-English place a plate appears on the live site, or null if it is gallery-only. */
export function slotLabel(photo: Pick<Photo, "id">, ordered: readonly Pick<Photo, "id">[]): string | null {
  const i = ordered.findIndex((p) => p.id === photo.id);
  if (i === -1) return null;
  if (i === 0) return "Hero lead · Deck 1";
  if (i === 1) return "Hero 2nd · Deck 2";
  return `Deck ${i + 1}`;
}
