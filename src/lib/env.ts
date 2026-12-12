// src/lib/env.ts

/** True in the GitHub Pages demo build (`npm run build:demo`), where Firebase is replaced by browser storage. */
export const IS_DEMO = import.meta.env.MODE === "demo";

/**
 * Turns a file in /public into a URL that also works when the site is hosted
 * in a sub-folder (e.g. https://user.github.io/stemxplore/).
 * Example: asset("/assets/logo.png")
 */
export function asset(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\//, "");
}
