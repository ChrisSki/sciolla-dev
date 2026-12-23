# Draft preview and Visual Editing

Editors preview unpublished changes in Studio's Presentation tool (`/studio/presentation`). It shows the site in an iframe in Draft Mode, with click-to-edit overlays. The setup follows Sanity's guide for Next.js Cache Components: `defineLive`, `sanityFetch`, `<SanityLive />` and `<VisualEditing />` from next-sanity.

## How a preview works

1. Presentation opens `/api/draft-mode/enable` with a short-lived preview secret. `defineEnableDraftMode` from `next-sanity/draft-mode` checks it against the dataset using the Viewer token (`SANITY_API_READ_TOKEN`). A wrong or missing secret gets a 401, and Draft Mode stays off.
2. The route turns Draft Mode on and redirects to the previewed path. Only a path on this site is accepted: the library keeps only the pathname, and the route refuses one that would become a protocol-relative URL (`//other-site`).
3. Each page reads `draftMode()`. For visitors it renders with `PUBLISHED` (published content, no stega) and is prerendered. In Draft Mode it renders inside `<Suspense>`, where `getDraftFetchOptions()` (`lib/content/live.ts`) resolves the perspective (`drafts`, unless Studio picked another) and turns stega on. Those options are passed into the `'use cache'` reads in `lib/content/client.ts`, as Sanity's guide asks: request-time values are resolved outside the cache.
4. The reads call `sanityFetch`, which uses the Viewer token for drafts and tags each result for Sanity Live.
5. Stega encodes each visible text field's Studio location as invisible characters, so the overlays know which field to open. Only the editorial text fields listed in `STEGA_FIELDS` (`lib/content/live.ts`) are encoded. Anchors, URLs, option values and dates are left alone, because the site uses them as IDs, links and lookup keys. Metadata and `llms.txt` always read with stega off.
6. `<SanityLive includeDrafts />` listens for content changes. In Draft Mode it refreshes the page when a draft changes, so edits in Studio show in the preview without a reload.
7. The draft banner shows only outside Presentation, as Sanity's docs do for the exit control. Its **Exit preview** posts to `/api/draft-mode/disable`, which clears the cookie and redirects home. Inside Presentation that would cut Studio's connection to the page, so `useIsPresentationTool()` hides the banner there.

## Published content

- `<SanityLive />` runs for every visitor. When published content changes, it revalidates the cache tags `sanityFetch` set.
- The publish webhook (`/api/revalidate`) still revalidates the `content` tag on every publish. It doesn't depend on a visitor having the site open.
- `next.config.ts` sets `cacheLife: { default: sanity }` (a year), as Sanity's guide does, because both of those revalidate on demand.

## What visitors download

The site layout renders `SanityTools` (`app/i18n/[lang]/sanity-tools.tsx`) inside `<Suspense>`, so pages keep their static shell (`○` in `next build`). It renders `<SanityLive />` for everyone. In Draft Mode only, it imports `draft-mode-ui.tsx` with `await import()`.

| Piece | For visitors |
|---|---|
| `<SanityLive />` | Loads. This is the cost of Sanity's setup: about 1.5 kB gzipped plus a connection to Sanity's live API. |
| `<VisualEditing />` from `next-sanity/visual-editing` | Its `next/dynamic` wrapper loads (a few hundred bytes). The overlays load only in Draft Mode. |
| Banner's Presentation check | `useIsPresentationTool()` from `next-sanity/hooks` brings in Visual Editing's client code (about 230 kB gzipped). Imported directly, it lands in every visitor's layout bundle. `lazy-hide-in-presentation.tsx` loads it with `React.lazy`, so it downloads only in Draft Mode. |
| Draft banner styles | `DraftBanner` puts its CSS in a React `<style>` tag, which React adds to the page only when the banner renders. A CSS Module imported under the site layout would ship to every visitor (an extra 0.4 kB file). |
| Studio | Lives in the `(studio)` route group, with its own root layout, so `<SanityLive />` never runs there (Sanity's advice for an embedded Studio). |

## Measured (gzipped, local production build)

| Homepage | JS | CSS |
|---|---|---|
| Before Phase 5 | 181.3 kB | 5.9 kB |
| With Studio and the route groups | 181.9 kB | 5.9 kB |
| With draft preview, as first built | 181.9 kB | 5.9 kB |
| With the Presentation handlers (2026-12-19) | 181.7 kB | 5.9 kB |
| With next-sanity's `VisualEditing` and a CSS Module banner (rejected) | 183.5 kB | 6.3 kB |
| Sanity's setup: `SanityLive`, `VisualEditing`, lazy Presentation check (2026-12-20) | 183.4 kB | 5.9 kB |
| Same, with `useIsPresentationTool` imported directly (rejected) | 408.9 kB | 8.7 kB |

The 2026-12-20 rows use a different measuring method from the earlier ones (KiB of each page's scripts, gzip default level), so compare them with each other. Measured the same way, `main` before this change was 181.6 kB.

`e2e/draft-mode.spec.ts` checks that `/` and `/work/hootsuite` load no Visual Editing or Studio code and no banner styles. It catches the large regressions. Small size changes only show up by measuring.

## Testing locally

Local runs read Sanity unless `CONTENT_SOURCE=fixtures` is set, and fixtures never carry stega. To check click-to-edit locally, make sure `CONTENT_SOURCE` isn't `fixtures`.
