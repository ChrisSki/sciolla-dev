# Implementation Plan: sciolla.dev Stage 1

Source spec: [SPEC.md](../SPEC.md) (V1, Stage 1)

Task details, acceptance criteria and verification steps: [tasks/todo.md](todo.md).

## Overview

Build the Stage 1 site in six phases. Foundations and the content layer come first. The X-ray system comes next, because it's the riskiest part and every component depends on its `XrayFrame`. Then the rest of the homepage, the case study page and site basics, Contentful operations, and launch. Each task leaves the site building and its tests passing. A checkpoint after each phase is where Chris reviews before work continues.

## Working Agreement

- **Coding guidance:** every task loads `vercel-react-best-practices` for React and Next.js code, and `modern-web-guidance` for HTML, CSS and browser-side code. Server-only code follows the bundled Next.js docs and the Contentful docs. The bundled Next.js docs win where they conflict. See SPEC.md, Coding guidance skills.
- **One PR per phase.** Each phase gets its own branch, `feat/stage-1-phase-<n>`. Phase 1 branches from `spec/stage-1`, so its PR also carries the spec and this plan. Phase 2 branches from `main` after Phase 1 merges. Phases 3, 4 and 5 can each branch from `main` after Phase 2 merges, in parallel (see Parallelization). Phase 6 branches from `main` after all three merge.
- **Commits:** one commit per finished task, made only after Chris OKs it. The PR is opened at the phase's checkpoint and merged by Chris.
- **Merge with a merge commit, never squash.** Per-task commits stay in `main`'s history. The build log dates its entries from them, and the public repo shows the work step by step.
- **Preview deploys from Phase 1.** The Vercel project is created in Task 6, so every phase PR has a preview URL Chris reviews at the checkpoint. Problems that only show up on Vercel (shallow git clone, env vars, production builds) surface early. Domain, DNS and email still wait for Task 25.

## Architecture Decisions

- **Content flows one way.** Server Components call `lib/content`, which returns plain typed objects. Components never see Contentful SDK types. Tests and local dev use `fixtures.json` through the same functions.
- **Missing credentials fail loudly once the site is live.** Without Contentful credentials the client reads fixtures. When `CONTENT_SOURCE=contentful` is set, missing credentials throw instead, so a misconfigured deploy can't quietly ship fixture content. The flag is set on Vercel production at launch (Task 25). It isn't keyed to `VERCEL_ENV=production`: once Vercel is linked in Phase 1, every merge to `main` makes a production deploy, and those would fail until Phase 5 adds credentials.
- **One cache tag.** Every CMS read is a `'use cache'` function with `cacheTag("content")`. Draft Mode is read inside the cached function with `draftMode()`, which the bundled docs allow. In Draft Mode, Next re-runs cached functions on every request, so preview needs no special cache path.
- **X-ray state lives in the browser only.** `XrayProvider` reads `?xray=` with `useSyncExternalStore`, server snapshot `off`. It doesn't use `useSearchParams`: under Cache Components that would need a Suspense boundary and pull the hero out of the static shell. It writes the URL with `history.replaceState`.
- **`XrayFrame` is the only way a component joins X-ray.** It renders the component's real root element (`as` prop), so nothing is duplicated. Tags are absolutely positioned children, and outlines use `outline`, so toggling a layer never shifts layout.
- **Deploy info is generated before build.** `scripts/deploy-info.ts` runs in a `prebuild` npm script. It writes `lib/deploy-art/deploy-info.generated.json` (git-ignored) with the current hash and the last 5 hashes. Pages import the JSON, so there's nothing to compute at runtime.
- **No i18n library.** Message files are flat JSON keyed by ID, and `t(locale, id)` is a plain lookup. `en-XA` is generated from `en` by `pseudo()`.
- **Fonts come before components.** Schibsted Grotesk and IBM Plex Mono were picked with Impeccable in Task 3 and approved on 2026-12-17, so no component is styled against the wrong fonts.
- **Impeccable's craft rules beat the mockup.** No eyebrow, no section numbers, and monospace only for code and data. Every UI task follows the craft rules and runs Impeccable's detector on what it changed.

## Task List

### Phase 1: Foundation
- [x] Task 1: Test and tooling setup
- [x] Task 2: CV source in the repo
- [x] Task 3: Design tokens, fonts and root layout
- [x] Task 4: Typed content client with fixtures
- [x] Task 5: i18n messages and pseudo-locale
- [ ] Task 6: Vercel project and preview deploys

### Checkpoint 1: Foundation (Chris reviews fonts and fixture copy on the preview deploy)

### Phase 2: Homepage shell and X-ray
- [ ] Task 7: Homepage shell (SiteNav, Hero, SiteFooter)
- [ ] Task 8: X-ray core and Components layer
- [ ] Task 9: Tokens layer
- [ ] Task 10: Content layer (editable headline)
- [ ] Task 11: Locale layer, All, motion and announcements

### Checkpoint 2: X-ray end to end

### Phase 3: Rest of the homepage
- [ ] Task 12: Selected work (CaseStudyCard)
- [ ] Task 13: Build log and About
- [ ] Task 14: Lab section and design-to-live slider
- [ ] Task 15: Locale stress test tile
- [ ] Task 16: Chart tile (sample data)
- [ ] Task 17: Deploy art tile and footer hash

### Checkpoint 3: Homepage complete

### Phase 4: Case study and site basics
- [ ] Task 18: Case study page
- [ ] Task 19: Case study diagrams
- [ ] Task 20: Metadata, 404, favicon, sitemap, robots, llms.txt

### Checkpoint 4: All pages

### Phase 5: Contentful operations
- [ ] Task 21: Content model migration and seed
- [ ] Task 22: Revalidate-on-publish webhook
- [ ] Task 23: Draft preview

### Checkpoint 5: Live CMS

### Phase 6: Launch
- [ ] Task 24: Build log entries
- [ ] Task 25: Vercel, domain and email
- [ ] Task 26: Launch audit

### Checkpoint 6: Stage 1 complete

## Parallelization

After Phase 2 merges, Phases 3, 4 and 5 each branch from `main` and can run at the same time, in separate sessions, each with its own PR:
- Phase 3: rest of the homepage (Tasks 12–17)
- Phase 4: case study and site basics (Tasks 18–20)
- Phase 5: Contentful operations (Tasks 21–23)

They overlap in two places. Phases 3 and 4 both add to `app/page.tsx` (sections and metadata), and Phases 4 and 5 both touch `lib/content`. Conflicts there are small and get resolved by whichever PR merges second. Nothing crosses phases otherwise: Phase 4's case study page doesn't wait for Phase 3's cards. The card-to-section click-through is tested in Task 26, once both are in `main`. Running them one after another in order 3, 4, 5 works too.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| The CV in Drive isn't phone-free, or a fact on the site isn't in it | High | Task 2 blocks on Chris confirming the PDF. Fixture copy cites CV facts only, and Chris reviews it at Checkpoint 1. |
| X-ray causes a hydration mismatch or layout shift | High | Built early (Task 8). End-to-end tests for hydration warnings, layout shift and duplicate IDs run at Checkpoint 2. |
| Something makes the homepage dynamic (`searchParams`, `cookies`, uncached fetch) | Med | `next build` output is checked at every checkpoint. The homepage must not be `ƒ` (dynamic). |
| New fonts hurt Lighthouse performance or CLS | Med | Fonts go through `next/font`, which self-hosts them and adjusts fallback metrics. Subset and limit weights. Lighthouse runs at Checkpoint 3, not just at launch. |
| Fixtures and the Contentful model drift apart | Med | The migration (Task 21) is written from `lib/content/types.ts`. The seed pushes `fixtures.json`, so a mismatch fails the seed. |
| A misconfigured deploy silently serves fixture content | Med | Production builds throw on missing credentials (see Architecture Decisions). |
| German or Arabic strings are wrong | Low | Chris's translator reviews them in Task 26, before launch. |
| Merges to `main` make failing production deploys before launch | Med | The credentials guard uses `CONTENT_SOURCE`, not `VERCEL_ENV`, so pre-launch production deploys build on fixtures (see Architecture Decisions). |
| DNS or email forwarding misconfigured at launch | Med | Task 25 is done with Chris. Each step is verified (`dig`, a test email) before the next. |

## Open Questions

1. **Contentful credentials.** Tasks 21–23 need the space ID and tokens in a local `.env.local` (git-ignored). Can you add those before Phase 5?
