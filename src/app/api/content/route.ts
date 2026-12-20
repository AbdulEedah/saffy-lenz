import { CONTENT_FIELD_BY_KEY } from "@/config/content";
import { apiError, apiSuccess } from "@/lib/api-response";
import { withAdmin } from "@/lib/route-helpers";
import { sanitizePlainText } from "@/lib/validation";
import { getContent, getOverrides, saveContent } from "@/services/content.service";

export const GET = withAdmin("GET /api/content", "Unable to load site content.", async () => {
  return apiSuccess({ content: await getContent(), overrides: await getOverrides() });
});

/** Body: { values: { "<content key>": "<new text>" } }. Blank (or the default text) resets a field. */
export const PUT = withAdmin("PUT /api/content", "Unable to save site content.", async (req) => {
  const body = (await req.json().catch(() => null)) as { values?: unknown } | null;
  const values = body?.values;
  if (!values || typeof values !== "object" || Array.isArray(values)) {
    return apiError("VALIDATION_ERROR", "Expected { values: { key: text } }.", 400);
  }

  const clean: Record<string, string> = {};
  for (const [key, raw] of Object.entries(values as Record<string, unknown>)) {
    const field = CONTENT_FIELD_BY_KEY[key];
    if (!field) return apiError("UNKNOWN_FIELD", `Unknown content field: ${key}`, 400);
    if (typeof raw !== "string") return apiError("VALIDATION_ERROR", `"${field.label}" must be text.`, 400);
    const text = sanitizePlainText(raw);
    if (text.length > field.max) {
      return apiError("VALIDATION_ERROR", `"${field.label}" must be ${field.max} characters or fewer.`, 400);
    }
    clean[key] = text;
  }

  await saveContent(clean);
  return apiSuccess({ content: await getContent(), overrides: await getOverrides() });
});
