"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { Loader2, Upload, X } from "lucide-react";
import { CATEGORY_META } from "@/config/site";
import { prepareImageForUpload } from "@/lib/prepare-image";
import type { AspectRatio, CategorySlug, Photo } from "@/types/portfolio";

const ASPECTS: AspectRatio[] = ["4/5", "3/4", "1/1", "16/10", "2/3"];
const field =
  "mt-1.5 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-xs focus:border-[var(--ink-light)] focus:outline-none";
const label = "block text-[10px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]";

/** Full editor for one plate: swap the picture, rename it, retitle it, move it between series, and more. */
export function PlateEditor({
  photo,
  slot,
  onClose,
  onSaved,
}: {
  photo: Photo;
  /** Where the plate appears on the live site, e.g. "Hero lead · Deck 1". */
  slot: string | null;
  onClose: () => void;
  onSaved: (photo: Photo, message: string) => void;
}) {
  const [current, setCurrent] = useState(photo);
  const [title, setTitle] = useState(photo.title);
  const [altText, setAltText] = useState(photo.altText);
  const [caption, setCaption] = useState(photo.caption);
  const [cameraSpec, setCameraSpec] = useState(photo.cameraSpec);
  const [location, setLocation] = useState(photo.location);
  const [year, setYear] = useState(String(photo.year));
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(photo.aspectRatio);
  const [categorySlug, setCategorySlug] = useState<CategorySlug>(photo.categorySlug);
  const [featured, setFeatured] = useState(photo.featured);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<"save" | "image" | null>(null);
  const [newImage, setNewImage] = useState<{ file: File; url: string } | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    dialogRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => () => { if (newImage) URL.revokeObjectURL(newImage.url); }, [newImage]);

  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewImage({ file, url: URL.createObjectURL(file) });
    setError(null);
  };

  const replaceImage = async () => {
    if (!newImage) return;
    setBusy("image");
    setError(null);
    try {
      const form = new FormData();
      form.append("file", await prepareImageForUpload(newImage.file));
      const res = await fetch(`/api/photos/${current.id}/image`, { method: "POST", body: form });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Could not replace the picture.");
        return;
      }
      setCurrent(json.data.photo);
      setNewImage(null);
      onSaved(json.data.photo, `Replaced the picture of "${json.data.photo.title}".`);
    } catch {
      setError("Network error while uploading.");
    } finally {
      setBusy(null);
    }
  };

  const saveDetails = async () => {
    setBusy("save");
    setError(null);
    try {
      const res = await fetch(`/api/photos/${current.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, altText, caption, cameraSpec, location, year: Number(year), aspectRatio, categorySlug, featured }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        const fieldErrors = json?.error?.details ? Object.values(json.error.details).flat().join(" ") : "";
        setError(`${json?.error?.message ?? "Could not save."} ${fieldErrors}`.trim());
        return;
      }
      onSaved(json.data.photo, `Saved "${json.data.photo.title}". The live site is updated.`);
      onClose();
    } catch {
      setError("Network error while saving.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/70 p-3 sm:p-8" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`Edit plate ${current.title}`}
        className="w-full max-w-3xl border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-5 text-[var(--ink-light)] outline-none sm:p-7"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line-dark)] pb-4">
          <div>
            <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--ink-light-muted)]">Edit plate</p>
            <h2 className="mt-1 font-display text-2xl">{current.title}</h2>
            <p className="mt-1 text-[11px] text-[var(--ink-light-muted)]">
              {slot ? `Shows on the live site as: ${slot}` : "Gallery only. Tick “Feature” to add it to the hero and 3D deck."}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close editor" className="flex h-9 w-9 shrink-0 items-center justify-center border border-[var(--line-dark)] hover:border-[var(--ink-light)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 grid gap-6 md:grid-cols-5">
          <div className="md:col-span-2">
            <p className={label}>Picture</p>
            <div className="relative mt-1.5 aspect-[4/5] w-full overflow-hidden border border-[var(--line-dark)] bg-[var(--bg-obsidian)]">
              {newImage ? (
                <img src={newImage.url} alt="New picture preview" className="mono-plate h-full w-full object-cover" />
              ) : (
                <Image src={current.imageUrl} alt={current.altText} fill sizes="300px" className="mono-plate object-cover" />
              )}
              {newImage && <span className="absolute left-2 top-2 bg-[var(--ink-light)] px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-[var(--bg-obsidian)]">New, not saved yet</span>}
            </div>

            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 border border-dashed border-[var(--line-dark)] px-3 py-3 text-[11px] uppercase tracking-[0.16em] hover:border-[var(--ink-light)]">
              <Upload className="h-3.5 w-3.5" />
              {newImage ? "Choose a different file" : "Replace picture"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={pick} className="sr-only" />
            </label>
            {newImage && (
              <button type="button" onClick={replaceImage} disabled={busy !== null} className="mt-2 inline-flex w-full items-center justify-center gap-2 bg-[var(--ink-light)] px-3 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--bg-obsidian)] disabled:opacity-50">
                {busy === "image" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Use this picture
              </button>
            )}
            <p className="mt-2 text-[10px] text-[var(--ink-light-muted)]">JPEG, PNG, WebP or AVIF up to 8 MB. The title, caption and its place on the site stay as they are.</p>
          </div>

          <div className="space-y-3.5 md:col-span-3">
            <div>
              <label htmlFor="pe-title" className={label}>Plate title (shown on the site)</label>
              <input id="pe-title" value={title} onChange={(e) => setTitle(e.target.value)} className={field} />
            </div>
            <div>
              <label htmlFor="pe-alt" className={label}>Alt text (describes the picture for screen readers)</label>
              <input id="pe-alt" value={altText} onChange={(e) => setAltText(e.target.value)} className={field} />
            </div>
            <div>
              <label htmlFor="pe-caption" className={label}>Caption</label>
              <textarea id="pe-caption" rows={3} value={caption} onChange={(e) => setCaption(e.target.value)} className={field} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pe-series" className={label}>Series</label>
                <select id="pe-series" value={categorySlug} onChange={(e) => setCategorySlug(e.target.value as CategorySlug)} className={field}>
                  {(Object.keys(CATEGORY_META) as CategorySlug[]).map((slug) => (
                    <option key={slug} value={slug}>{CATEGORY_META[slug].label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pe-aspect" className={label}>Shape</label>
                <select id="pe-aspect" value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value as AspectRatio)} className={field}>
                  {ASPECTS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label htmlFor="pe-camera" className={label}>Camera</label>
                <input id="pe-camera" value={cameraSpec} onChange={(e) => setCameraSpec(e.target.value)} className={field} />
              </div>
              <div>
                <label htmlFor="pe-year" className={label}>Year</label>
                <input id="pe-year" type="number" value={year} onChange={(e) => setYear(e.target.value)} className={`${field} tabular-nums`} />
              </div>
            </div>
            <div>
              <label htmlFor="pe-location" className={label}>Location</label>
              <input id="pe-location" value={location} onChange={(e) => setLocation(e.target.value)} className={field} />
            </div>
            <label className="flex items-center gap-2.5 text-xs text-[var(--ink-light-muted)]">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4 accent-[var(--ink-light)]" />
              Feature: show in the hero, the 3D descent and the Darkroom Deck
            </label>
          </div>
        </div>

        {error && <p role="alert" className="mt-4 border border-[var(--ink-light)] bg-[var(--ink-light)] px-3 py-2 text-xs text-[var(--bg-obsidian)]">{error}</p>}

        <div className="mt-6 flex justify-end gap-2 border-t border-[var(--line-dark)] pt-4">
          <button type="button" onClick={onClose} className="border border-[var(--line-dark)] px-4 py-2.5 text-xs uppercase tracking-[0.16em] text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]">Close</button>
          <button type="button" onClick={saveDetails} disabled={busy !== null} className="inline-flex items-center gap-2 bg-[var(--ink-light)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)] disabled:opacity-50">
            {busy === "save" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save details
          </button>
        </div>
      </div>
    </div>
  );
}
