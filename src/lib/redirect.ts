// src/lib/redirect.ts
// Reads a "?redirect=/some/path" value and only allows paths inside this site,
// so a link like "?redirect=https://evil.com" can't send users elsewhere.
export function getSafeRedirect(value: string | null, fallback = "/modules"): string {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
