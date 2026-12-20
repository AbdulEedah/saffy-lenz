"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Calendar,
  ImagePlus,
  Loader2,
  LogOut,
  MessageSquareQuote,
  Pencil,
  Star,
  Trash2,
  Type,
  Upload,
} from "lucide-react";
import { DeckOrderPanel } from "@/components/admin/DeckOrderPanel";
import { PlateEditor } from "@/components/admin/PlateEditor";
import { SiteTextEditor } from "@/components/admin/SiteTextEditor";
import type { ContentValues } from "@/config/content";
import { CATEGORY_META, SITE_CONFIG } from "@/config/site";
import { orderDeck, slotLabel } from "@/lib/deck";
import { prepareImageForUpload } from "@/lib/prepare-image";
import type {
  AspectRatio,
  Booking,
  BookingStatus,
  CategorySlug,
  Photo,
  Review,
} from "@/types/portfolio";

type StudioTab = "photos" | "content" | "bookings" | "reviews";

const STATUS_OPTIONS: BookingStatus[] = ["new", "reviewing", "confirmed", "archived"];
const ASPECT_OPTIONS: AspectRatio[] = ["4/5", "3/4", "1/1", "16/10", "2/3"];

export function AdminDashboard({
  adminEmail,
  initialPhotos,
  initialBookings,
  initialReviews,
  initialContent,
}: {
  adminEmail: string;
  initialContent: ContentValues;
  initialPhotos: Photo[];
  initialBookings: Booking[];
  initialReviews: Review[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<StudioTab>("photos");
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [banner, setBanner] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [editing, setEditing] = useState<Photo | null>(null);

  // Upload form state
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [categorySlug, setCategorySlug] = useState<CategorySlug>("portrait");
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [cameraSpec, setCameraSpec] = useState("Hasselblad X2D 100C");
  const [location, setLocation] = useState("Lagos");
  const [year, setYear] = useState("2026");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("4/5");
  const [featured, setFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  // New review state
  const [revName, setRevName] = useState("");
  const [revRole, setRevRole] = useState("");
  const [revCategory, setRevCategory] = useState<CategorySlug>("portrait");
  const [revProject, setRevProject] = useState("");
  const [revQuote, setRevQuote] = useState("");
  const [revSaving, setRevSaving] = useState(false);

  const [photoFilter, setPhotoFilter] = useState<"all" | CategorySlug>("all");

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  };

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0] ?? null;
    setFile(picked);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (picked) {
      setPreviewUrl(URL.createObjectURL(picked));
    } else {
      setPreviewUrl(null);
    }
  };

  const handleUploadPhoto = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    if (!file) {
      setBanner({ type: "err", text: "Choose a JPEG, PNG, WebP, or AVIF image file first." });
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", await prepareImageForUpload(file));
      form.append("categorySlug", categorySlug);
      form.append("title", title);
      form.append("altText", altText || `${title} monochrome photograph`);
      form.append("caption", caption);
      form.append("cameraSpec", cameraSpec);
      form.append("location", location);
      form.append("year", year);
      form.append("aspectRatio", aspectRatio);
      form.append("featured", String(featured));

      const res = await fetch("/api/photos", { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setBanner({ type: "err", text: json?.error?.message ?? "Upload failed." });
        return;
      }

      setPhotos((prev) => [json.data.photo, ...prev]);
      setTitle("");
      setAltText("");
      setCaption("");
      setFile(null);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setBanner({ type: "ok", text: `Uploaded "${json.data.photo.title}" to ${categorySlug}.` });
    } catch {
      setBanner({ type: "err", text: "Network error during image upload." });
    } finally {
      setUploading(false);
    }
  };

  const handleToggleFeatured = async (photo: Photo) => {
    const nextVal = !photo.featured;
    const res = await fetch(`/api/photos/${photo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: nextVal }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setPhotos((prev) => prev.map((p) => (p.id === photo.id ? json.data.photo : p)));
    }
  };

  const handleChangePhotoCategory = async (photo: Photo, nextCategory: CategorySlug) => {
    const res = await fetch(`/api/photos/${photo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categorySlug: nextCategory }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setPhotos((prev) => prev.map((p) => (p.id === photo.id ? json.data.photo : p)));
      setBanner({ type: "ok", text: `Moved "${photo.title}" to ${CATEGORY_META[nextCategory].label}.` });
    }
  };

  const handleDeletePhoto = async (photo: Photo) => {
    if (!window.confirm(`Delete "${photo.title}" permanently? Its picture file is removed too.`)) return;
    const res = await fetch(`/api/photos/${photo.id}`, { method: "DELETE" });
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      setBanner({ type: "ok", text: `Deleted "${photo.title}".` });
    }
  };

  const handleBookingStatus = async (bookingId: number, status: BookingStatus) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? json.data.booking : b)));
    }
  };

  const handleDeleteBooking = async (bookingId: number) => {
    const res = await fetch(`/api/bookings/${bookingId}`, { method: "DELETE" });
    if (res.ok) {
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
    }
  };

  const handleCreateReview = async (e: FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setRevSaving(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: revName,
          clientRole: revRole,
          categorySlug: revCategory,
          projectTitle: revProject,
          quote: revQuote,
          rating: 5,
          published: true,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setBanner({ type: "err", text: json?.error?.message ?? "Could not add review." });
        return;
      }
      setReviews((prev) => [json.data.review, ...prev]);
      setRevName("");
      setRevRole("");
      setRevProject("");
      setRevQuote("");
      setBanner({ type: "ok", text: "Published new client review." });
    } finally {
      setRevSaving(false);
    }
  };

  const handleToggleReviewPublished = async (review: Review) => {
    const res = await fetch(`/api/reviews/${review.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !review.published }),
    });
    const json = await res.json();
    if (res.ok && json.ok) {
      setReviews((prev) => prev.map((r) => (r.id === review.id ? json.data.review : r)));
    }
  };

  const handleDeleteReview = async (id: number) => {
    const res = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const deckOrdered = orderDeck(photos);
  const visiblePhotos =
    photoFilter === "all" ? photos : photos.filter((p) => p.categorySlug === photoFilter);

  return (
    <div className="min-h-screen bg-[var(--bg-obsidian)] pb-16 text-[var(--ink-light)]">
      {/* Studio Top Bar */}
      <header className="border-b border-[var(--line-dark)] bg-[var(--bg-obsidian-2)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--ink-light-muted)]">
              {SITE_CONFIG.brandName} Admin Studio
            </p>
            <p className="mt-0.5 text-xs text-[var(--ink-light)]">{adminEmail}</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 border border-[var(--line-dark)] px-3.5 py-2 text-xs uppercase tracking-[0.16em] hover:border-[var(--ink-light)]"
            >
              Live Site
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 border border-[var(--line-dark)] px-3.5 py-2 text-xs uppercase tracking-[0.16em] text-[var(--ink-light-muted)] hover:border-[var(--ink-light)] hover:text-[var(--ink-light)]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-8">
        {/* Studio Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[var(--line-dark)] pb-4">
          <button
            type="button"
            onClick={() => setTab("photos")}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] ${
              tab === "photos"
                ? "border-[var(--ink-light)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
                : "border-[var(--line-dark)] text-[var(--ink-light-muted)]"
            }`}
          >
            <ImagePlus className="h-3.5 w-3.5" />
            Plates ({photos.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("content")}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] ${
              tab === "content"
                ? "border-[var(--ink-light)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
                : "border-[var(--line-dark)] text-[var(--ink-light-muted)]"
            }`}
          >
            <Type className="h-3.5 w-3.5" />
            Site Text
          </button>

          <button
            type="button"
            onClick={() => setTab("bookings")}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] ${
              tab === "bookings"
                ? "border-[var(--ink-light)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
                : "border-[var(--line-dark)] text-[var(--ink-light-muted)]"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Bookings ({bookings.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("reviews")}
            className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] ${
              tab === "reviews"
                ? "border-[var(--ink-light)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
                : "border-[var(--line-dark)] text-[var(--ink-light-muted)]"
            }`}
          >
            <MessageSquareQuote className="h-3.5 w-3.5" />
            Reviews ({reviews.length})
          </button>
        </div>

        {banner && (
          <div
            role="status"
            className={`mt-5 border px-4 py-3 text-xs ${
              banner.type === "ok"
                ? "border-[var(--ink-light)] bg-[var(--bg-obsidian-2)] text-[var(--ink-light)]"
                : "border-[var(--ink-light)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* PHOTOS TAB */}
        {tab === "photos" && (
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            {/* Upload Panel */}
            <form
              onSubmit={handleUploadPhoto}
              className="space-y-4 border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-5 lg:col-span-4"
            >
              <h2 className="font-display text-2xl">Upload New Plate</h2>

              <label className="flex cursor-pointer flex-col items-center justify-center border border-dashed border-[var(--line-dark)] bg-[var(--bg-obsidian)] p-5 text-center hover:border-[var(--ink-light)]">
                <Upload className="h-5 w-5 text-[var(--ink-light-muted)]" />
                <span className="mt-2 text-xs uppercase tracking-[0.16em]">
                  {file ? file.name : "Select Photo (JPEG, PNG, WebP, AVIF)"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  onChange={handleFilePick}
                  className="sr-only"
                />
              </label>

              {previewUrl && (
                <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--line-dark)]">
                  <img
                    src={previewUrl}
                    alt="Selected upload preview"
                    className="mono-plate h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
                    Series *
                  </label>
                  <select
                    value={categorySlug}
                    onChange={(e) => setCategorySlug(e.target.value as CategorySlug)}
                    className="mt-1.5 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs"
                  >
                    <option value="portrait">Portrait</option>
                    <option value="wedding">Wedding</option>
                    <option value="editorials">Editorials</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
                    Aspect Ratio
                  </label>
                  <select
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                    className="mt-1.5 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs"
                  >
                    {ASPECT_OPTIONS.map((ar) => (
                      <option key={ar} value={ar}>
                        {ar}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
                  Plate Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Monograph Study No. 08"
                  className="mt-1.5 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
                  Alt Text (Accessibility) *
                </label>
                <input
                  type="text"
                  required
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Monochrome studio portrait in wool coat"
                  className="mt-1.5 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
                  Caption
                </label>
                <textarea
                  rows={2}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Story or lighting notes..."
                  className="mt-1.5 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2 text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={cameraSpec}
                  onChange={(e) => setCameraSpec(e.target.value)}
                  placeholder="Camera"
                  aria-label="Camera Spec"
                  className="col-span-2 border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  aria-label="Year"
                  className="border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2 text-xs tabular-nums"
                />
              </div>

              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City / Location"
                aria-label="Location"
                className="w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2 text-xs"
              />

              <label className="flex items-center gap-2.5 text-xs text-[var(--ink-light-muted)]">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[var(--ink-light)]"
                />
                Feature in Hero / 3D Darkroom Deck
              </label>

              <button
                type="submit"
                disabled={uploading}
                className="inline-flex w-full items-center justify-center gap-2 bg-[var(--ink-light)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)] disabled:opacity-60"
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Publish Plate"
                )}
              </button>
            </form>

            {/* Existing Plates Manager */}
            <div className="space-y-8 lg:col-span-8">
              <DeckOrderPanel photos={photos} onChange={setPhotos} onNotify={setBanner} />

              <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-dark)] pb-4">
                <h2 className="font-display text-2xl">Archived Plates</h2>
                <div className="flex flex-wrap gap-1.5">
                  {(["all", "portrait", "wedding", "editorials"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setPhotoFilter(f)}
                      className={`border px-3 py-1.5 text-[11px] uppercase tracking-[0.16em] ${
                        photoFilter === f
                          ? "border-[var(--ink-light)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
                          : "border-[var(--line-dark)] text-[var(--ink-light-muted)]"
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {visiblePhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="flex gap-4 border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-3"
                  >
                    <div className="relative h-28 w-22 shrink-0 overflow-hidden bg-[var(--bg-obsidian)]">
                      <Image
                        src={photo.imageUrl}
                        alt={photo.altText}
                        fill
                        sizes="110px"
                        className="mono-plate object-cover"
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <p className="truncate font-display text-lg">{photo.title}</p>
                        <p className="mt-0.5 text-[11px] text-[var(--ink-light-muted)]">
                          {photo.location || "Studio"} · {photo.year}
                        </p>
                        <p className="mt-1 text-[10px] uppercase tracking-[0.14em] text-[var(--ink-light)]">
                          {slotLabel(photo, deckOrdered) ?? "Gallery only"}
                        </p>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Category for ${photo.title}`}
                          value={photo.categorySlug}
                          onChange={(e) =>
                            handleChangePhotoCategory(photo, e.target.value as CategorySlug)
                          }
                          className="border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-2 py-1 text-[11px] uppercase"
                        >
                          <option value="portrait">Portrait</option>
                          <option value="wedding">Wedding</option>
                          <option value="editorials">Editorials</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => handleToggleFeatured(photo)}
                          aria-label={`Toggle featured for ${photo.title}`}
                          className={`inline-flex items-center gap-1 border px-2 py-1 text-[10px] uppercase tracking-[0.14em] ${
                            photo.featured
                              ? "border-[var(--ink-light)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
                              : "border-[var(--line-dark)] text-[var(--ink-light-muted)]"
                          }`}
                        >
                          <Star className="h-3 w-3" />
                          3D
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditing(photo)}
                          aria-label={`Edit ${photo.title}`}
                          className="ml-auto inline-flex items-center gap-1 border border-[var(--line-dark)] px-2 py-1 text-[10px] uppercase tracking-[0.14em] hover:border-[var(--ink-light)]"
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeletePhoto(photo)}
                          aria-label={`Delete ${photo.title}`}
                          className="flex h-7 w-7 items-center justify-center border border-[var(--line-dark)] text-[var(--ink-light-muted)] hover:border-[var(--ink-light)] hover:text-[var(--ink-light)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              </div>
            </div>
          </div>
        )}

        {tab === "content" && <SiteTextEditor initialContent={initialContent} onNotify={setBanner} />}

        {/* BOOKINGS TAB */}
        {tab === "bookings" && (
          <div className="mt-8 space-y-4">
            <h2 className="font-display text-2xl">Commission Inquiries</h2>
            {bookings.length === 0 ? (
              <div className="border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-8 text-sm text-[var(--ink-light-muted)]">
                No booking inquiries received yet. Submit one from the portfolio booking form to test triage here.
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--line-dark)] pb-3">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
                          #{b.id} · {CATEGORY_META[b.categorySlug].label} ·{" "}
                          {b.preferredDate || "Flexible Date"}
                        </p>
                        <h3 className="mt-1 font-display text-2xl">{b.clientName}</h3>
                        <p className="text-xs text-[var(--ink-light-muted)]">
                          {b.clientEmail}
                          {b.clientPhone ? ` · ${b.clientPhone}` : ""}
                          {b.location ? ` · ${b.location}` : ""}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Status for booking ${b.id}`}
                          value={b.status}
                          onChange={(e) =>
                            handleBookingStatus(b.id, e.target.value as BookingStatus)
                          }
                          className="border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-1.5 text-xs uppercase tracking-[0.14em]"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteBooking(b.id)}
                          aria-label={`Delete booking ${b.id}`}
                          className="flex h-8 w-8 items-center justify-center border border-[var(--line-dark)] text-[var(--ink-light-muted)] hover:border-[var(--ink-light)] hover:text-[var(--ink-light)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--ink-light)]">
                      {b.message}
                    </p>
                    {b.budgetTier && (
                      <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--ink-light-muted)]">
                        Scope: {b.budgetTier}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* REVIEWS TAB */}
        {tab === "reviews" && (
          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <form
              onSubmit={handleCreateReview}
              className="space-y-4 border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-5 lg:col-span-4"
            >
              <h2 className="font-display text-2xl">Add Client Review</h2>
              <input
                type="text"
                required
                value={revName}
                onChange={(e) => setRevName(e.target.value)}
                placeholder="Client Name"
                className="w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs"
              />
              <input
                type="text"
                required
                value={revRole}
                onChange={(e) => setRevRole(e.target.value)}
                placeholder="Role (e.g. Bride & Groom, Creative Director)"
                className="w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs"
              />
              <select
                value={revCategory}
                onChange={(e) => setRevCategory(e.target.value as CategorySlug)}
                className="w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs"
              >
                <option value="portrait">Portrait</option>
                <option value="wedding">Wedding</option>
                <option value="editorials">Editorials</option>
              </select>
              <input
                type="text"
                value={revProject}
                onChange={(e) => setRevProject(e.target.value)}
                placeholder="Project Title"
                className="w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs"
              />
              <textarea
                required
                rows={4}
                value={revQuote}
                onChange={(e) => setRevQuote(e.target.value)}
                placeholder="Client testimonial quote..."
                className="w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs"
              />
              <button
                type="submit"
                disabled={revSaving}
                className="w-full bg-[var(--ink-light)] px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)] disabled:opacity-60"
              >
                {revSaving ? "Saving..." : "Publish Review"}
              </button>
            </form>

            <div className="space-y-4 lg:col-span-8">
              <h2 className="font-display text-2xl">Published & Archived Reviews</h2>
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em]">
                        {r.clientName} · {r.categorySlug}
                      </p>
                      <p className="text-xs text-[var(--ink-light-muted)]">
                        {r.clientRole} {r.projectTitle ? `· ${r.projectTitle}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleReviewPublished(r)}
                        className={`border px-3 py-1 text-[10px] uppercase tracking-[0.16em] ${
                          r.published
                            ? "border-[var(--ink-light)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
                            : "border-[var(--line-dark)] text-[var(--ink-light-muted)]"
                        }`}
                      >
                        {r.published ? "Published" : "Hidden"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteReview(r.id)}
                        aria-label={`Delete review by ${r.clientName}`}
                        className="flex h-7 w-7 items-center justify-center border border-[var(--line-dark)] text-[var(--ink-light-muted)] hover:border-[var(--ink-light)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-3 font-display text-lg italic text-[var(--ink-light)]">
                    &ldquo;{r.quote}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {editing && (
        <PlateEditor
          photo={editing}
          slot={slotLabel(editing, deckOrdered)}
          onClose={() => setEditing(null)}
          onSaved={(updated, message) => {
            setPhotos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
            setEditing((cur) => (cur && cur.id === updated.id ? updated : cur));
            setBanner({ type: "ok", text: message });
          }}
        />
      )}
    </div>
  );
}
