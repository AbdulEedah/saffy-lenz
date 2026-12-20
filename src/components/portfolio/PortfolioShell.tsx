"use client";

import { useState } from "react";
import { ContentProvider } from "@/components/content/ContentProvider";
import { DescentTunnel } from "@/components/cinema/DescentTunnel";
import { ExposureIntro } from "@/components/cinema/ExposureIntro";
import { IntroProvider } from "@/components/cinema/IntroContext";
import { CursorLens } from "@/components/cinema/CursorLens";
import { Manifesto } from "@/components/cinema/Manifesto";
import { IrisReveal } from "@/components/cinema/IrisReveal";
import { TapShutter } from "@/components/cinema/TapShutter";
import { ViewfinderHUD } from "@/components/cinema/ViewfinderHUD";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileThumbNav } from "@/components/layout/MobileThumbNav";
import {
  FilmGrainOverlay,
  KineticMarquee,
  ScrollProgressRule,
} from "@/components/motion/MotionPrimitives";
import { BookingSection } from "@/components/portfolio/BookingSection";
import { CategoryGallery } from "@/components/portfolio/CategoryGallery";
import { HeroStage } from "@/components/portfolio/HeroStage";
import { LightboxModal } from "@/components/portfolio/LightboxModal";
import { PerspectiveDeck3D } from "@/components/portfolio/PerspectiveDeck3D";
import { ReviewsSection } from "@/components/portfolio/ReviewsSection";
import { StudioSection } from "@/components/portfolio/StudioSection";
import { orderDeck } from "@/lib/deck";
import type { ContentValues } from "@/config/content";
import type { Category, CategorySlug, Photo, Review } from "@/types/portfolio";

export function PortfolioShell({
  categories,
  photos,
  reviews,
  content,
}: {
  categories: Category[];
  photos: Photo[];
  reviews: Review[];
  content: ContentValues;
}) {
  const [activeFilter, setActiveFilter] = useState<"all" | CategorySlug>("all");
  const [lightboxPhoto, setLightboxPhoto] = useState<Photo | null>(null);
  const [bookingCategory, setBookingCategory] = useState<CategorySlug>("portrait");

  // The deck, hero and descent follow the admin's Deck order.
  const featuredPhotos = orderDeck(photos);
  const deckPhotos = featuredPhotos.length >= 3 ? featuredPhotos : photos.slice(0, 6);

  const leadPhoto = featuredPhotos[0] ?? photos[0];
  const secondaryPhoto = featuredPhotos[1] ?? photos[1];

  const handleBookCategory = (cat: CategorySlug) => {
    setBookingCategory(cat);
    const el = document.getElementById("booking");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <ContentProvider content={content}>
    <IntroProvider>
    <div className="relative min-h-screen">
      <ExposureIntro />
      <ScrollProgressRule />
      <FilmGrainOverlay />
      <ViewfinderHUD />
      <TapShutter />
      <CursorLens />
      <a
        href="#gallery"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:bg-[var(--ink-light)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-[0.2em] focus:text-[var(--bg-obsidian)]"
      >
        Skip to gallery
      </a>

      <Header
        onSelectCategory={(cat) => {
          setActiveFilter(cat);
        }}
      />

      <main>
        <HeroStage
          leadPhoto={leadPhoto}
          secondaryPhoto={secondaryPhoto}
          onInspectPhoto={setLightboxPhoto}
        />

        <KineticMarquee
          items={[
            "PORTRAIT",
            "WEDDING",
            "EDITORIALS",
            "CLIENT REVIEW",
            "SILVER GELATIN",
            "SAFFY ATELIER",
          ]}
        />

        <DescentTunnel photos={deckPhotos} />

        <PerspectiveDeck3D photos={deckPhotos} onInspectPhoto={setLightboxPhoto} />

        <Manifesto />

        {/* Dark-to-paper: the series opens like a lens as it rises into view */}
        <IrisReveal>
          <CategoryGallery
            categories={categories}
            photos={photos}
            activeFilter={activeFilter}
            onFilterChange={setActiveFilter}
            onInspectPhoto={setLightboxPhoto}
            onBookCategory={handleBookCategory}
          />

          <ReviewsSection reviews={reviews} />

          <StudioSection />

          <BookingSection
            categorySlug={bookingCategory}
            onCategoryChange={setBookingCategory}
          />
        </IrisReveal>
      </main>

      <Footer />
      <MobileThumbNav />

      <LightboxModal
        photo={lightboxPhoto}
        photos={photos}
        onClose={() => setLightboxPhoto(null)}
        onSelectPhoto={setLightboxPhoto}
        onBookCategory={handleBookCategory}
      />
    </div>
    </IntroProvider>
    </ContentProvider>
  );
}
