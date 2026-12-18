"use client";

import { useState } from "react";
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
import type { Category, CategorySlug, Photo, Review } from "@/types/portfolio";

export function PortfolioShell({
  categories,
  photos,
  reviews,
}: {
  categories: Category[];
  photos: Photo[];
  reviews: Review[];
}) {
  const [activeFilter, setActiveFilter] = useState<"all" | CategorySlug>("all");
  const [lightboxPhoto, setLightboxPhoto] = useState<Photo | null>(null);
  const [bookingCategory, setBookingCategory] = useState<CategorySlug>("portrait");

  const featuredPhotos = photos.filter((p) => p.featured);
  const deckPhotos = featuredPhotos.length >= 3 ? featuredPhotos : photos.slice(0, 6);

  const leadPhoto = featuredPhotos[0] ?? photos[0];
  const secondaryPhoto = featuredPhotos[1] ?? photos[1];

  const handleBookCategory = (cat: CategorySlug) => {
    setBookingCategory(cat);
    const el = document.getElementById("booking");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen">
      <ScrollProgressRule />
      <FilmGrainOverlay />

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

        <PerspectiveDeck3D photos={deckPhotos} onInspectPhoto={setLightboxPhoto} />

        <CategoryGallery
          categories={categories}
          photos={photos}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          onInspectPhoto={setLightboxPhoto}
          onBookCategory={handleBookCategory}
        />

        <ReviewsSection reviews={reviews} />

        <BookingSection
          categorySlug={bookingCategory}
          onCategoryChange={setBookingCategory}
        />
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
  );
}
