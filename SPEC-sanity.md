# Change spec: Sanity instead of Contentful

Status: adopted. Proposed 2026-12-18 and built in Phase 5. Chris chose Sanity, the embedded Studio and array ordering. [SPEC.md](SPEC.md) is updated to match; this file records what changed and why.

## Why

The site's CMS moves from Contentful to Sanity before any CMS operations are built (Phase 5 hasn't started).

- **The model lives in the repo.** Sanity schema types are TypeScript next to the code that reads them, so reviewers see the content model in the same PR as the components.
- **Editing on the page.** Sanity's Presentation tool and Visual Editing give click-to-edit overlays on the live page in Draft Mode. That is the real version of what the X-ray Content layer demonstrates.
- **Breadth.** Chris's production CMS work is in Contentful (see the Hootsuite case study). This site shows the same practices on a second headless CMS.
- **Cost.** Sanity's free plan covers the site: public datasets, Visual Editing, Presentation and 2 GROQ webhooks.

The Hootsuite case study doesn't change: that work really was Contentful, so its card, sections and the `contentfulApps` diagram stay.

## Decisions

| Topic | Decision |
|---|---|
| Studio | Embedded in this app at `/studio`. Same-origin preview, so Draft Mode cookies work in every browser without third-party cookie access. `/studio` is disallowed in `robots.txt` and marked `noindex`. |
| Studio isolation | Studio must not get the site's layout chrome (fonts, `globals.css`, XrayProvider, the draft banner). Phase 5 splits `app/` into `(site)` and `(studio)` route groups, each with its own root layout. This moves `app/layout.tsx` and `app/page.tsx`, so Phase 5 starts after Phases 3 and 4 merge. |
| Reads | `@sanity/client` `fetch` with GROQ, inside the existing `'use cache'` functions tagged `content`. Projections return the plain types in `lib/content/types.ts`, so components don't change. Changed in PR #8: reads now use `defineLive` with `sanityFetch` and `<SanityLive />`, Sanity's setup for Cache Components, so Presentation refreshes on draft edits. The webhook stays. See [docs/visual-editing.md](docs/visual-editing.md). |
| Ordering | Arrays in the parent document set order (case studies, experience, case study sections), so editors drag to reorder. `order` is removed from `CaseStudy`, `Experience`, the fixtures and `lib/content` in Phase 5. |
| Draft preview | `defineEnableDraftMode` from `next-sanity/draft-mode` at `/api/draft-mode/enable` replaces the hand-written `/api/draft` secret check: the Presentation tool proves the request with a Viewer token. `/api/draft-mode/disable` stays hand-written. Draft reads use the `drafts` perspective, with stega encoding so `<VisualEditing />` can map text to fields. |
| Revalidate | A GROQ-powered webhook on publish and unpublish calls `POST /api/revalidate`. `parseBody` from `next-sanity/webhook` checks the signature. A valid one calls `revalidateTag("content", { expire: 0 })`; an invalid or missing one returns 401. |
| Model as code | Schema types in `sanity/schemaTypes/`, validations in the schema (seo title max 70, description 50–170, unique slugs, option lists). No numbered migrations in Stage 1; later content changes use `sanity migration`. |
| Seed | `npm run cms:seed` writes the fixtures into an empty dataset in one transaction with fixed document IDs, using a write token. It refuses to run on a non-empty dataset. Removed in Phase 6, once the dataset held real content. |
| Types | Hand-written `lib/content/types.ts` stays the contract. `sanity typegen` is not adopted in Stage 1, to keep one source of truth while fixtures exist. |
| X-ray Content panel | Uses Sanity's terms: `schema type: pageHero`, with field types `string` and `text`. Changed in Phase 5 with the rest of the CMS code. |
| Environment | `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` (public by design: Studio needs them in the browser), `SANITY_API_READ_TOKEN` (Viewer, draft reads), `SANITY_API_WRITE_TOKEN` (seed only, local; dropped with the seed in Phase 6), `SANITY_REVALIDATE_SECRET`. `CONTENT_SOURCE` takes `fixtures` or `sanity`; Phase 6 made Sanity the default, so only `fixtures` remains. |

## Things to verify in Phase 5, before building on them

- With Cache Components on, route segment `dynamic` is removed. Sanity's embedded Studio guide exports `dynamic = 'force-static'` from the Studio page: leave that out and check the route still builds.
- `draftMode()` is request-time. `<VisualEditing />` and the draft banner must sit inside a Suspense boundary so the homepage keeps its static shell (`○` in `next build`).
- Confirm that `defineEnableDraftMode` rejects requests without a valid preview secret and never redirects off-site. The docs read during planning didn't say; if it doesn't, wrap it with those checks.
- Read the Cache Components skill in the next-sanity repo (`skills/sanity-live-cache-components`) and the installed `next-sanity` docs before writing reads.
- Stega strings must not reach `generateMetadata`, `generateStaticParams`, `llms.txt` or string comparisons: use `stega: false` there or `stegaClean`.
- Studio adds `sanity` and `styled-components`. The homepage's First Load JS must not change.
- Node version on Vercel meets next-sanity's minimum.

## Impact on the plan

- Phase 5 is renamed "Sanity operations", and Tasks 21–23 are rewritten (see `tasks/todo.md`).
- Phases 3 and 4 are unaffected: components only see `lib/content` types.
- Task 13's About section renders experience in the order `lib/content` returns, not by `order`.
- Tasks 24 and 25 publish to Sanity and point the Sanity webhook at production.
- Chris creates the Sanity project and dataset before Phase 5 and puts the IDs and tokens in `.env.local`. The Contentful credentials in `.env.local` can then be removed.
