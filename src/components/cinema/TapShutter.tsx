"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { haptic } from "@/lib/haptics";

interface Ring {
  id: number;
  x: number;
  y: number;
}

const MAX_RINGS = 4;

/**
 * Every tap anywhere fires a small aperture ripple under the finger, plus a haptic tick when the
 * tap lands on something interactive. Rendered once; listens on the window.
 */
export function TapShutter() {
  const reduced = useReducedMotion();
  const [rings, setRings] = useState<Ring[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    if (reduced) return;

    const onDown = (e: PointerEvent) => {
      const target = e.target as Element | null;
      if (target?.closest("input, textarea, select, [data-no-ripple]")) return;

      const id = nextId.current++;
      setRings((prev) => [...prev.slice(-(MAX_RINGS - 1)), { id, x: e.clientX, y: e.clientY }]);

      if (target?.closest("a, button, [role='button']")) haptic(6);
    };

    window.addEventListener("pointerdown", onDown, { passive: true });
    return () => window.removeEventListener("pointerdown", onDown);
  }, [reduced]);

  const remove = (id: number) => setRings((prev) => prev.filter((r) => r.id !== id));

  if (reduced) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60] overflow-hidden mix-blend-difference">
      {rings.map((ring) => (
        <motion.span
          key={ring.id}
          className="absolute h-20 w-20 rounded-full border border-[var(--ink-light)]"
          style={{ left: ring.x - 40, top: ring.y - 40 }}
          initial={{ scale: 0.25, opacity: 0.85 }}
          animate={{ scale: 1.5, opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          onAnimationComplete={() => remove(ring.id)}
        />
      ))}
    </div>
  );
}
