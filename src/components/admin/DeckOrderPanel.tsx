"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDown, ArrowUp } from "lucide-react";
import { orderDeck, slotLabel } from "@/lib/deck";
import type { Photo } from "@/types/portfolio";

/**
 * Orders the featured plates. The first is the hero lead, the second the hero's side plate, and the
 * whole list is the Darkroom Deck and the 3D descent, exactly as visitors see them.
 */
export function DeckOrderPanel({
  photos,
  onChange,
  onNotify,
}: {
  photos: Photo[];
  onChange: (updated: Photo[]) => void;
  onNotify: (banner: { type: "ok" | "err"; text: string }) => void;
}) {
  const [busy, setBusy] = useState(false);
  const ordered = orderDeck(photos);

  const move = async (from: number, to: number) => {
    if (to < 0 || to >= ordered.length || busy) return;
    const next = [...ordered];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);

    setBusy(true);
    try {
      const results = await Promise.all(
        next.map(async (photo, i) => {
          const deckOrder = (i + 1) * 10;
          if (photo.deckOrder === deckOrder) return photo;
          const res = await fetch(`/api/photos/${photo.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ deckOrder }),
          });
          const json = await res.json();
          if (!res.ok || !json.ok) throw new Error(json?.error?.message ?? "Could not reorder.");
          return json.data.photo as Photo;
        }),
      );
      const byId = new Map(results.map((p) => [p.id, p]));
      onChange(photos.map((p) => byId.get(p.id) ?? p));
      onNotify({ type: "ok", text: `Moved "${item.title}" to position ${to + 1}.` });
    } catch (e) {
      onNotify({ type: "err", text: e instanceof Error ? e.message : "Could not reorder." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-4">
      <h3 className="font-display text-xl">Deck order</h3>
      <p className="mt-1 text-[11px] text-[var(--ink-light-muted)]">
        Featured plates, in the order visitors see them. #1 is the big hero photo, #2 the smaller hero photo. Add more by
        ticking “Feature” on a plate.{ordered.length < 3 && " Feature at least 3 plates, otherwise the site falls back to the first six plates."}
      </p>
      <ol className="mt-3 space-y-2">
        {ordered.map((photo, i) => (
          <li key={photo.id} className="flex items-center gap-3 border border-[var(--line-dark)] bg-[var(--bg-obsidian)] p-2">
            <span className="w-6 text-center font-display text-sm tabular-nums">{i + 1}</span>
            <div className="relative h-12 w-10 shrink-0 overflow-hidden">
              <Image src={photo.imageUrl} alt="" fill sizes="40px" className="mono-plate object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs">{photo.title}</p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--ink-light-muted)]">{slotLabel(photo, ordered)}</p>
            </div>
            <button type="button" disabled={busy || i === 0} onClick={() => move(i, i - 1)} aria-label={`Move ${photo.title} earlier`} className="flex h-8 w-8 items-center justify-center border border-[var(--line-dark)] hover:border-[var(--ink-light)] disabled:opacity-25">
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button type="button" disabled={busy || i === ordered.length - 1} onClick={() => move(i, i + 1)} aria-label={`Move ${photo.title} later`} className="flex h-8 w-8 items-center justify-center border border-[var(--line-dark)] hover:border-[var(--ink-light)] disabled:opacity-25">
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
        {ordered.length === 0 && <li className="text-xs text-[var(--ink-light-muted)]">No featured plates yet.</li>}
      </ol>
    </section>
  );
}
