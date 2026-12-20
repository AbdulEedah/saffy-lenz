"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, RotateCcw } from "lucide-react";
import { CONTENT_DEFAULTS, CONTENT_FIELDS, CONTENT_GROUPS, type ContentValues } from "@/config/content";

const inputClass =
  "mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3 py-2.5 text-sm text-[var(--ink-light)] focus:border-[var(--ink-light)] focus:outline-none";

/**
 * Edits every piece of live-site text. Fields are grouped by the section they appear in and named
 * "Section · what it is", each with a note on exactly where visitors see it.
 */
export function SiteTextEditor({
  initialContent,
  onNotify,
}: {
  initialContent: ContentValues;
  onNotify: (banner: { type: "ok" | "err"; text: string }) => void;
}) {
  const [saved, setSaved] = useState<ContentValues>(initialContent);
  const [draft, setDraft] = useState<ContentValues>(initialContent);
  const [saving, setSaving] = useState(false);

  const dirtyKeys = useMemo(() => CONTENT_FIELDS.filter((f) => (draft[f.key] ?? "") !== (saved[f.key] ?? "")).map((f) => f.key), [draft, saved]);
  const edited = (key: string) => (saved[key] ?? "") !== CONTENT_DEFAULTS[key];

  const save = async () => {
    setSaving(true);
    try {
      const values = Object.fromEntries(dirtyKeys.map((k) => [k, draft[k] ?? ""]));
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ values }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onNotify({ type: "err", text: json?.error?.message ?? "Could not save the site text." });
        return;
      }
      setSaved(json.data.content);
      setDraft(json.data.content);
      onNotify({ type: "ok", text: `Saved ${dirtyKeys.length} change${dirtyKeys.length === 1 ? "" : "s"}. The live site is updated.` });
    } catch {
      onNotify({ type: "err", text: "Network error while saving." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--line-dark)] pb-4">
        <div>
          <h2 className="font-display text-2xl">Site Text</h2>
          <p className="mt-1 max-w-xl text-xs text-[var(--ink-light-muted)]">
            Every field is named after the section it lives in, with a note on where visitors see it. Changes go live as soon as you
            save. Clear a field, or press the reset arrow, to bring back the original wording.
          </p>
        </div>
        <Link
          href="/"
          target="_blank"
          className="inline-flex items-center gap-1.5 border border-[var(--line-dark)] px-3.5 py-2 text-xs uppercase tracking-[0.16em] hover:border-[var(--ink-light)]"
        >
          Open live site
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-6 space-y-3">
        {CONTENT_GROUPS.map((group, gi) => {
          const fields = CONTENT_FIELDS.filter((f) => f.group === group);
          const groupDirty = fields.filter((f) => dirtyKeys.includes(f.key)).length;
          return (
            <details key={group} open={gi === 0} className="group border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm uppercase tracking-[0.16em]">
                <span>{group}</span>
                <span className="text-[10px] text-[var(--ink-light-muted)]">
                  {fields.length} fields{groupDirty > 0 ? ` · ${groupDirty} unsaved` : ""}
                </span>
              </summary>
              <div className="grid gap-5 border-t border-[var(--line-dark)] p-4 md:grid-cols-2">
                {fields.map((f) => {
                  const value = draft[f.key] ?? "";
                  const id = `content-${f.key}`;
                  return (
                    <div key={f.key} className={f.multiline ? "md:col-span-2" : ""}>
                      <div className="flex items-start justify-between gap-3">
                        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-[0.14em]">
                          {f.label}
                          {edited(f.key) && <span className="ml-2 text-[10px] font-normal text-[var(--ink-light-muted)]">edited</span>}
                        </label>
                        <button
                          type="button"
                          onClick={() => setDraft((d) => ({ ...d, [f.key]: CONTENT_DEFAULTS[f.key] }))}
                          disabled={value === CONTENT_DEFAULTS[f.key]}
                          aria-label={`Reset ${f.label} to the original`}
                          className="shrink-0 text-[var(--ink-light-muted)] hover:text-[var(--ink-light)] disabled:opacity-25"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[var(--ink-light-muted)]">{f.hint}</p>
                      {f.multiline ? (
                        <textarea id={id} rows={3} maxLength={f.max} value={value} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} className={inputClass} />
                      ) : (
                        <input id={id} type="text" maxLength={f.max} value={value} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} className={inputClass} />
                      )}
                      <p className="mt-1 text-right text-[10px] tabular-nums text-[var(--ink-light-muted)]">
                        {value.length} / {f.max}
                      </p>
                    </div>
                  );
                })}
              </div>
            </details>
          );
        })}
      </div>

      <div className="sticky bottom-0 z-20 mt-6 flex items-center justify-between gap-4 border border-[var(--line-dark)] bg-[var(--bg-obsidian)]/95 px-4 py-3 backdrop-blur">
        <p className="text-xs text-[var(--ink-light-muted)]">
          {dirtyKeys.length === 0 ? "No unsaved changes." : `${dirtyKeys.length} unsaved change${dirtyKeys.length === 1 ? "" : "s"}.`}
        </p>
        <div className="flex items-center gap-2">
          {dirtyKeys.length > 0 && (
            <button type="button" onClick={() => setDraft(saved)} className="border border-[var(--line-dark)] px-3.5 py-2.5 text-xs uppercase tracking-[0.16em] text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]">
              Discard
            </button>
          )}
          <button
            type="button"
            onClick={save}
            disabled={saving || dirtyKeys.length === 0}
            className="inline-flex items-center gap-2 bg-[var(--ink-light)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)] disabled:opacity-40"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save to live site
          </button>
        </div>
      </div>
    </div>
  );
}
