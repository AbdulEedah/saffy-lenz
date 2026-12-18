"use client";

import { AnimatePresence, motion } from "motion/react";
import { EASE_OUT_EXPO, KineticLine } from "@/components/motion/MotionPrimitives";
import { PhotoPlate3D } from "@/components/portfolio/PhotoPlate3D";
import { CATEGORY_META } from "@/config/site";
import type { Category, CategorySlug, Photo } from "@/types/portfolio";

type FilterOption = "all" | CategorySlug;

const FILTER_TABS: Array<{ id: FilterOption; label: string }> = [
  { id: "all", label: "All Plates" },
  { id: "portrait", label: "Portrait" },
  { id: "wedding", label: "Wedding" },
  { id: "editorials", label: "Editorials" },
];

export function CategoryGallery({
  categories,
  photos,
  activeFilter,
  onFilterChange,
  onInspectPhoto,
  onBookCategory,
}: {
  categories: Category[];
  photos: Photo[];
  activeFilter: FilterOption;
  onFilterChange: (next: FilterOption) => void;
  onInspectPhoto: (photo: Photo) => void;
  onBookCategory: (category: CategorySlug) => void;
}) {
  const visiblePhotos =
    activeFilter === "all"
      ? photos
      : photos.filter((photo) => photo.categorySlug === activeFilter);

  const activeCategoryMeta =
    activeFilter === "all"
      ? {
          index: "01—03",
          label: "Complete Monograph",
          tagline: "Portrait, Wedding, and Editorial plates curated in stark monochrome.",
          description:
            "Every photograph below is framed for mobile inspection. Tap any plate to enter the darkroom lightbox with camera specs and series notes.",
        }
      : {
          ...CATEGORY_META[activeFilter],
          ...(() => {
            const found = categories.find((c) => c.slug === activeFilter);
            return found
              ? { label: found.name, tagline: found.tagline, description: found.description }
              : {};
          })(),
        };

  return (
    <section
      id="gallery"
      className="relative bg-[var(--bg-paper)] py-20 text-[var(--ink-dark)] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Chapter Header */}
        <div className="grid gap-8 border-b border-[var(--line-light)] pb-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--ink-dark-muted)]">
              Archive {activeCategoryMeta.index}
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,8vw,4.75rem)] leading-[0.94] tracking-tight">
              <KineticLine>{activeCategoryMeta.label}</KineticLine>
            </h2>
          </div>

          <div className="md:col-span-5">
            <p className="text-sm font-medium text-[var(--ink-dark)]">{activeCategoryMeta.tagline}</p>
            <p className="mt-2 text-sm leading-relaxed text-[var(--ink-dark-muted)]">
              {activeCategoryMeta.description}
            </p>
          </div>
        </div>

        {/* Filter Bar with shared layout indicator */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line-light)] pb-4">
          <div role="tablist" aria-label="Filter portfolio series" className="flex flex-wrap gap-2">
            {FILTER_TABS.map((tab) => {
              const selected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => onFilterChange(tab.id)}
                  className={`relative px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] transition-colors ${
                    selected
                      ? "text-[var(--ink-light)]"
                      : "text-[var(--ink-dark-muted)] hover:text-[var(--ink-dark)]"
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="saffy-filter-pill"
                      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                      className="absolute inset-0 bg-[var(--bg-obsidian)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {activeFilter !== "all" && (
            <button
              type="button"
              onClick={() => onBookCategory(activeFilter)}
              className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-dark)] underline underline-offset-4"
            >
              Book {CATEGORY_META[activeFilter].label} Commission
            </button>
          )}
        </div>

        {/* Asymmetric Editorial Grid */}
        {visiblePhotos.length === 0 ? (
          <div className="mt-12 border border-[var(--line-light)] p-10 text-center">
            <p className="font-display text-2xl">No plates archived in this series yet.</p>
            <p className="mt-2 text-sm text-[var(--ink-dark-muted)]">
              Upload new plates inside the Studio Admin dashboard.
            </p>
          </div>
        ) : (
          <motion.div
            layout
            className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-7"
          >
            <AnimatePresence mode="popLayout">
              {visiblePhotos.map((photo, idx) => {
                const isWide = photo.aspectRatio === "16/10";
                return (
                  <PhotoPlate3D
                    key={photo.id}
                    photo={photo}
                    index={idx}
                    wideSpan={isWide}
                    onInspect={onInspectPhoto}
                  />
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
