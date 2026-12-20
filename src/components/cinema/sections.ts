"use client";

import { useEffect, useState } from "react";

/** The chapters of the page, in scroll order. Labels feed the viewfinder HUD. */
export const CHAPTERS = [
  { id: "top", label: "Opening" },
  { id: "descent", label: "The Descent" },
  { id: "stage-3d", label: "Darkroom Deck" },
  { id: "manifesto", label: "The Manifesto" },
  { id: "gallery", label: "The Series" },
  { id: "reviews", label: "Testimony" },
  { id: "studio", label: "The Method" },
  { id: "booking", label: "The Atelier" },
] as const;

export type ChapterId = (typeof CHAPTERS)[number]["id"];

/**
 * Tracks which chapter is crossing the middle of the viewport.
 * Uses one IntersectionObserver with a thin horizontal band at screen centre, so it stays
 * cheap on phones (no scroll listeners).
 */
export function useActiveChapter(): ChapterId {
  const [active, setActive] = useState<ChapterId>("top");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id as ChapterId);
        }
      },
      { rootMargin: "-48% 0px -48% 0px", threshold: 0 },
    );

    for (const chapter of CHAPTERS) {
      const el = document.getElementById(chapter.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return active;
}
