"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { EASE_OUT_EXPO, KineticLine } from "@/components/motion/MotionPrimitives";
import { haptic } from "@/lib/haptics";
import type { Photo } from "@/types/portfolio";

export function PerspectiveDeck3D({
  photos,
  onInspectPhoto,
}: {
  photos: Photo[];
  onInspectPhoto: (photo: Photo) => void;
}) {
  const deckPhotos = photos.length > 0 ? photos : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"],
  });

  const stageRotateX = useTransform(scrollYProgress, [0, 0.5, 1], [10, 0, -8]);
  const stageScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.95, 1, 0.96]);

  if (deckPhotos.length === 0) return null;

  const safeIndex = ((activeIndex % deckPhotos.length) + deckPhotos.length) % deckPhotos.length;
  const activePhoto = deckPhotos[safeIndex];

  const goNext = () => {
    haptic(9);
    setActiveIndex((prev) => (prev + 1) % deckPhotos.length);
  };
  const goPrev = () => {
    haptic(9);
    setActiveIndex((prev) => (prev - 1 + deckPhotos.length) % deckPhotos.length);
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -45 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      goPrev();
    }
  };

  return (
    <section
      id="stage-3d"
      ref={stageRef}
      className="relative overflow-hidden bg-[var(--bg-obsidian)] py-20 text-[var(--ink-light)] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--line-dark)] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--ink-light-muted)]">
              Interactive 3D Folio · Swipe or Scroll
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,7vw,4.25rem)] leading-[0.95] tracking-tight">
              <KineticLine>THE DARKROOM DECK</KineticLine>
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 md:justify-end">
            <span className="text-xs uppercase tracking-[0.22em] text-[var(--ink-light-muted)] tabular-nums">
              {String(safeIndex + 1).padStart(2, "0")} / {String(deckPhotos.length).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous 3D plate"
                className="flex h-11 w-11 items-center justify-center border border-[var(--line-dark)] transition-colors hover:border-[var(--ink-light)] hover:bg-[var(--ink-light)] hover:text-[var(--bg-obsidian)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next 3D plate"
                className="flex h-11 w-11 items-center justify-center border border-[var(--line-dark)] transition-colors hover:border-[var(--ink-light)] hover:bg-[var(--ink-light)] hover:text-[var(--bg-obsidian)]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* 3D Perspective Stage */}
        <motion.div
          style={{
            perspective: 1200,
            rotateX: stageRotateX,
            scale: stageScale,
          }}
          className="relative mt-12 h-[460px] w-full select-none sm:h-[540px] md:h-[600px]"
        >
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={handleDragEnd}
            className="relative h-full w-full cursor-grab active:cursor-grabbing"
            style={{ transformStyle: "preserve-3d" }}
          >
            {deckPhotos.map((photo, idx) => {
              let offset = idx - safeIndex;
              if (offset > deckPhotos.length / 2) offset -= deckPhotos.length;
              if (offset < -deckPhotos.length / 2) offset += deckPhotos.length;

              const absOffset = Math.abs(offset);
              const isVisible = absOffset <= 2;
              if (!isVisible) return null;

              const isCenter = offset === 0;
              const translateX = `${offset * 58}%`;
              const translateZ = -absOffset * 150;
              const rotateY = offset * -20;
              const scale = isCenter ? 1 : Math.max(0.76, 1 - absOffset * 0.13);
              const opacity = isCenter ? 1 : Math.max(0.28, 1 - absOffset * 0.36);

              return (
                <motion.div
                  key={photo.id}
                  initial={false}
                  animate={{
                    x: translateX,
                    z: translateZ,
                    rotateY,
                    scale,
                    opacity,
                  }}
                  transition={{ duration: 0.72, ease: EASE_OUT_EXPO }}
                  onClick={() => {
                    if (isCenter) {
                      onInspectPhoto(photo);
                    } else {
                      setActiveIndex(idx);
                    }
                  }}
                  style={{
                    zIndex: 20 - absOffset,
                    transformStyle: "preserve-3d",
                  }}
                  className="absolute left-1/2 top-1/2 w-[78vw] max-w-[380px] -translate-x-1/2 -translate-y-1/2 sm:w-[340px] md:w-[390px]"
                >
                  <div
                    className={`group relative overflow-hidden border bg-[var(--bg-obsidian-2)] transition-colors ${
                      isCenter ? "border-[var(--ink-light)]/75" : "border-[var(--line-dark)]"
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden">
                      <Image
                        src={photo.imageUrl}
                        alt={photo.altText}
                        fill
                        sizes="(max-width: 768px) 80vw, 400px"
                        className="mono-plate pointer-events-none object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[oklch(0.11_0.005_75/0.85)] via-transparent to-transparent" />

                      {isCenter && (
                        <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center border border-[var(--ink-light)]/40 bg-[var(--bg-obsidian)]/70 text-[var(--ink-light)] backdrop-blur-sm">
                          <Expand className="h-3.5 w-3.5" />
                        </div>
                      )}
                    </div>

                    <div className="flex items-end justify-between gap-3 border-t border-[var(--line-dark)] px-4 py-3.5">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--ink-light-muted)]">
                          {photo.categoryName} · {photo.year}
                        </p>
                        <p className="mt-1 truncate font-display text-lg text-[var(--ink-light)]">
                          {photo.title}
                        </p>
                      </div>
                      <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
                        {photo.location}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </motion.div>

        {/* Active Plate Editorial Strip */}
        <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-[var(--line-dark)] pt-5 sm:flex-row sm:items-center">
          <p className="max-w-xl text-sm text-[var(--ink-light-muted)]">{activePhoto.caption}</p>
          <button
            type="button"
            onClick={() => onInspectPhoto(activePhoto)}
            className="shrink-0 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-light)] underline underline-offset-4"
          >
            Open Full Plate
          </button>
        </div>
      </div>
    </section>
  );
}
