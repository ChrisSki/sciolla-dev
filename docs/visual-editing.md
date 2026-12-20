# Draft preview and Visual Editing

Editors preview unpublished changes in Studio's Presentation tool (`/studio/presentation`). It shows the site in an iframe in Draft Mode, with a banner and click-to-edit overlays. Visitors never download any of that code.

## How a preview works

1. Presentation opens `/api/draft-mode/enable` with a short-lived preview secret. `defineEnableDraftMode` from `next-sanity/draft-mode` checks it against the dataset using the Viewer token (`SANITY_API_READ_TOKEN`). A wrong or missing secret gets a 401, and Draft Mode stays off.
2. The route turns Draft Mode on and redirects to the previewed path. Only a path on this site is accepted: the library keeps only the pathname, and the route refuses one that would become a protocol-relative URL (`//other-site`).
3. In Draft Mode, Next re-runs the `'use cache'` reads in `lib/content/client.ts` on every request. They read the `drafts` perspective with the token, skipping the CDN.
4. Stega encodes each visible text field's Studio location as invisible characters, so the overlays know which field to open. Only the editorial text fields listed in `STEGA_FIELDS` (`lib/content/sanity.ts`) are encoded. Anchors, URLs, option values and dates are left alone, because the site uses them as IDs, links and lookup keys. Metadata and `llms.txt` read with `{ stega: false }`.
5. **Exit preview** in the banner posts to `/api/draft-mode/disable`, which clears the cookie and redirects home.

## Keeping it off visitors' pages

The site layout renders the draft tools inside `<Suspense>`, so pages keep their static shell (`○` in `next build`).

| Piece | How it stays out of public pages |
|---|---|
| `DraftModeTools` (`app/(site)/draft-mode-tools.tsx`) | Reads `draftMode()` and returns `null` when it's off. It imports `draft-mode-ui.tsx` with `await import()` only when it's on. |
| Visual Editing | `visual-editing-loader.tsx` loads `visual-editing.tsx` (next-sanity's client component plus this site's handlers) with `React.lazy`, so the code downloads only when it renders. Don't use the `VisualEditing` export from `next-sanity/visual-editing` here: its `next/dynamic` wrapper ends up in every visitor's layout chunk (about 1.6 kB gzipped). |
| Draft banner styles | `DraftBanner` puts its CSS in a React `<style>` tag, which React adds to the page only when the banner renders. A CSS Module imported under the site layout would ship to every visitor (an extra 0.4 kB file). |
| Studio | Lives in the `(studio)` route group, with its own root layout. |

`app/(site)/visual-editing.tsx` gives Visual Editing these handlers:

- **`refresh`** re-renders the page with `router.refresh()` after a save in Studio. Without it, next-sanity ignores saves and logs a `console.debug` saying so. On production, draft edits never reached the Presentation preview until this was added.
- **`onPerspectiveChange`** and **`onVariantChange`** tell Presentation the page handles those changes itself. Presentation then keeps the frame's URL as it is instead of reloading the frame. The perspective stays `drafts` unless someone picks "published" or a release in Studio, so this rarely matters. next-sanity's own server `VisualEditing` passes both for the same reason.

Draft reads always use the `drafts` perspective, so each handler just re-renders the page. next-sanity's own perspective server actions aren't used: they're marked internal and outside semver.

## Measured (gzipped, local production build, 2026-12-18)

| Homepage | JS | CSS |
|---|---|---|
| Before Phase 5 | 181.3 kB | 5.9 kB |
| With Studio and the route groups | 181.9 kB | 5.9 kB |
| With draft preview, as first built | 181.9 kB | 5.9 kB |
| With the Presentation handlers (2026-12-19) | 181.7 kB | 5.9 kB |
| With next-sanity's `VisualEditing` and a CSS Module banner (rejected) | 183.5 kB | 6.3 kB |

The 0.6 kB over the original baseline comes from splitting the app into two root layouts. It contains no Sanity code.

In Draft Mode the homepage loads 23 scripts instead of 9: those are the Visual Editing code, fetched only then.

`e2e/draft-mode.spec.ts` checks that `/` and `/work/hootsuite` load no Visual Editing or Studio code and no banner styles. It catches the large regressions. Small size changes, like the rejected wrapper above, only show up by measuring.
