"use client";

import { useState, type PointerEvent } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/MotionPrimitives";
import type { AspectRatio, Photo } from "@/types/portfolio";

const ASPECT_CLASS_MAP: Record<AspectRatio, string> = {
  "4/5": "aspect-[4/5]",
  "3/4": "aspect-[3/4]",
  "1/1": "aspect-square",
  "16/10": "aspect-[16/10]",
  "2/3": "aspect-[2/3]",
};

export function PhotoPlate3D({
  photo,
  index,
  onInspect,
  wideSpan = false,
}: {
  photo: Photo;
  index: number;
  onInspect: (photo: Photo) => void;
  wideSpan?: boolean;
}) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0, sheenX: 50, sheenY: 50 });

  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    // Mouse tilts on hover; touch tilts while a finger is pressed (scroll cancels it cleanly).
    if (e.pointerType !== "mouse" && e.buttons === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rotateX: (0.5 - py) * (e.pointerType === "mouse" ? 7 : 11),
      rotateY: (px - 0.5) * (e.pointerType === "mouse" ? 7 : 11),
      sheenX: px * 100,
      sheenY: py * 100,
    });
  };

  const resetTilt = () => {
    setTilt({ rotateX: 0, rotateY: 0, sheenX: 50, sheenY: 50 });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 28, clipPath: "inset(10% 0% 0% 0%)" }}
      whileInView={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0%)" }}
      exit={{ opacity: 0, y: 14 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.85, delay: Math.min(index * 0.05, 0.25), ease: EASE_OUT_EXPO }}
      className={wideSpan ? "md:col-span-8" : "md:col-span-4"}
      style={{ perspective: 1000 }}
    >
      <motion.button
        type="button"
        onClick={() => onInspect(photo)}
        onPointerDown={handlePointerMove}
        onPointerMove={handlePointerMove}
        onPointerUp={resetTilt}
        onPointerCancel={resetTilt}
        onPointerLeave={resetTilt}
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
        }}
        transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
        className="group relative block w-full border border-[var(--line-light)] bg-[var(--bg-paper-2)] text-left transition-colors hover:border-[var(--ink-dark)] active:scale-[0.99]"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className={`relative w-full overflow-hidden bg-[var(--bg-obsidian)] ${ASPECT_CLASS_MAP[photo.aspectRatio]}`}>
          <Image
            src={photo.imageUrl}
            alt={photo.altText}
            fill
            sizes={wideSpan ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"}
            className="mono-plate object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
          />

          {/* Dynamic pointer light sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-active:opacity-100"
            style={{
              background: `radial-gradient(circle at ${tilt.sheenX}% ${tilt.sheenY}%, rgba(255,255,255,0.14), transparent 55%)`,
            }}
          />

          <div className="pointer-events-none absolute left-3 top-3 border border-[var(--ink-light)]/25 bg-[var(--bg-obsidian)]/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--ink-light)] backdrop-blur-sm tabular-nums">
            {String(index + 1).padStart(2, "0")} · {photo.categoryName}
          </div>
        </div>

        <div className="flex items-start justify-between gap-3 border-t border-[var(--line-light)] bg-[var(--bg-paper)] px-4 py-4 text-[var(--ink-dark)]">
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl tracking-tight text-[var(--ink-dark)]">
              {photo.title}
            </h3>
            <p className="mt-1 truncate text-xs uppercase tracking-[0.16em] text-[var(--ink-dark-muted)]">
              {photo.location || "Studio"} · {photo.year}
            </p>
          </div>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[var(--ink-dark-muted)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--ink-dark)]" />
        </div>
      </motion.button>
    </motion.div>
  );
}
