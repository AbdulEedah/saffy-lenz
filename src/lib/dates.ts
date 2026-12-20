/** SQLite `datetime('now')` yields "YYYY-MM-DD HH:MM:SS" in UTC with no zone marker. Return real ISO-8601. */
export function sqliteToIso(value: string): string {
  if (!value) return value;
  if (/[zZ]|[+-]\d{2}:?\d{2}$/.test(value)) return value;
  return `${value.replace(" ", "T")}Z`;
}
