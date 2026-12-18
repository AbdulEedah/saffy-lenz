"use client";

import { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/MotionPrimitives";
import type { CategorySlug, Photo } from "@/types/portfolio";

export function LightboxModal({
  photo,
  photos,
  onClose,
  onSelectPhoto,
  onBookCategory,
}: {
  photo: Photo | null;
  photos: Photo[];
  onClose: () => void;
  onSelectPhoto: (next: Photo) => void;
  onBookCategory: (category: CategorySlug) => void;
}) {
  const currentIndex = photo ? photos.findIndex((p) => p.id === photo.id) : -1;

  const goNext = () => {
    if (photos.length === 0 || currentIndex < 0) return;
    onSelectPhoto(photos[(currentIndex + 1) % photos.length]);
  };

  const goPrev = () => {
    if (photos.length === 0 || currentIndex < 0) return;
    onSelectPhoto(photos[(currentIndex - 1 + photos.length) % photos.length]);
  };

  useEffect(() => {
    if (!photo) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photo?.id, currentIndex]);

  const handleSwipeEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -55 || info.velocity.x < -300) {
      goNext();
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      goPrev();
    }
  };

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={photo.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
          className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-obsidian)]/98 text-[var(--ink-light)] backdrop-blur-md"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between border-b border-[var(--line-dark)] px-4 py-3.5 sm:px-8">
            <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-[var(--ink-light-muted)] tabular-nums">
              <span>
                {String(currentIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
              </span>
              <span className="hidden sm:inline">· {photo.categoryName}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous photograph"
                className="flex h-10 w-10 items-center justify-center border border-[var(--line-dark)] transition-colors hover:border-[var(--ink-light)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next photograph"
                className="flex h-10 w-10 items-center justify-center border border-[var(--line-dark)] transition-colors hover:border-[var(--ink-light)]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close lightbox"
                className="flex h-10 w-10 items-center justify-center border border-[var(--line-dark)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Main Plate Stage (swipeable on mobile) */}
          <div className="relative flex flex-1 flex-col overflow-y-auto lg:grid lg:grid-cols-12 lg:overflow-hidden">
            <motion.div
              key={photo.id}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={handleSwipeEnd}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="relative flex min-h-[52vh] flex-1 items-center justify-center p-4 sm:p-8 lg:col-span-8 lg:min-h-0"
            >
              <div className="relative h-full min-h-[46vh] w-full max-w-3xl lg:min-h-[72vh]">
                <Image
                  src={photo.imageUrl}
                  alt={photo.altText}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="mono-plate pointer-events-none object-contain"
                />
              </div>
            </motion.div>

            {/* Metadata & Story Drawer */}
            <div className="flex flex-col justify-between border-t border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-5 sm:p-8 lg:col-span-4 lg:border-l lg:border-t-0">
              <div>
                <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--ink-light-muted)]">
                  {photo.categoryName} · {photo.year}
                </p>
                <h3 className="mt-2 font-display text-3xl leading-tight sm:text-4xl">
                  {photo.title}
                </h3>
                {photo.caption && (
                  <p className="mt-4 text-sm leading-relaxed text-[var(--ink-light-muted)]">
                    {photo.caption}
                  </p>
                )}

                <dl className="mt-8 space-y-3 border-t border-[var(--line-dark)] pt-5 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.18em] text-[var(--ink-light-muted)]">
                      Location
                    </dt>
                    <dd className="text-right text-[var(--ink-light)]">
                      {photo.location || "Private Studio"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.18em] text-[var(--ink-light-muted)]">
                      Optics
                    </dt>
                    <dd className="text-right text-[var(--ink-light)]">
                      {photo.cameraSpec || "Medium Format Monochrome"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.18em] text-[var(--ink-light-muted)]">
                      Format
                    </dt>
                    <dd className="text-right text-[var(--ink-light)] tabular-nums">
                      {photo.aspectRatio} Plate
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-8 border-t border-[var(--line-dark)] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    const cat = photo.categorySlug;
                    onClose();
                    onBookCategory(cat);
                  }}
                  className="w-full bg-[var(--ink-light)] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)] transition-opacity hover:opacity-90"
                >
                  Commission {photo.categoryName} Session
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
