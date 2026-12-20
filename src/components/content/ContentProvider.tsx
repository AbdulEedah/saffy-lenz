"use client";

import { createContext, useContext, type ReactNode } from "react";
import { CONTENT_DEFAULTS, type ContentValues } from "@/config/content";

const ContentContext = createContext<ContentValues>(CONTENT_DEFAULTS);

/** Supplies the live (admin-edited) copy to every section. Falls back to the built-in defaults. */
export function ContentProvider({ content, children }: { content: ContentValues; children: ReactNode }) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

/** `const t = useContent(); t("hero.line1")`. Unknown keys return an empty string. */
export function useContent(): (key: string) => string {
  const content = useContext(ContentContext);
  return (key) => content[key] ?? CONTENT_DEFAULTS[key] ?? "";
}
