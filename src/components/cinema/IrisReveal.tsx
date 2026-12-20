"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

/**
 * Scroll-linked iris: a curved dome of the wrapped section widens like a lens aperture as it climbs
 * into view, so a dark-to-light chapter change feels like a lamp switching on.
 * Animates clip-path only (GPU-friendly). Fully open once the section top reaches 25% of the screen.
 *
 * The radius is sized to the viewport in pixels (not percent) because the wrapped content is many
 * screens tall; a percentage radius would scale with that height and never look like an aperture.
 */
const CLOSED = "circle(0px at 50% 0px)";

export function IrisReveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.25"],
  });

  const clipPath = useTransform(scrollYProgress, (p) => {
    // Identical string on the server and for the first client render, so hydration matches.
    if (p <= 0 || typeof window === "undefined") return CLOSED;
    // Once open, make the circle effectively infinite so the rest of the tall section is never clipped.
    if (p >= 1) return "circle(150000px at 50% 0px)";

    // The aperture is centred below the section's top edge, so as it widens a curved dome rises
    // (a circle centred on the edge itself would only ever show a flat line).
    const centreY = window.innerHeight * 0.5;
    const fullyOpen = Math.hypot(window.innerWidth / 2, centreY) + 32;
    return `circle(${p * fullyOpen}px at 50% ${centreY}px)`;
  });

  return (
    <motion.div ref={ref} className={className} style={reduced ? undefined : { clipPath }}>
      {children}
    </motion.div>
  );
}
