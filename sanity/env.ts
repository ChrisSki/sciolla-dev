// Public by design: Studio reads these in the browser. Empty when the site
// runs on fixtures (tests, CI), so nothing here may throw at import.
export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "";

/** Pinned so a Sanity API change never alters what the queries return. */
export const apiVersion = "2026-12-01";
