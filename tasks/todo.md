# Stage 1 Tasks

Spec: [SPEC.md](../SPEC.md) · Plan: [tasks/plan.md](plan.md)

**Before writing code in any task:** load `vercel-react-best-practices` for React and Next.js code, and `modern-web-guidance` for HTML, CSS and browser-side code. Server-only code follows the bundled Next.js docs, the installed `next-sanity` docs and Sanity's docs (see SPEC.md, Coding guidance skills).

**Branches and PRs:** one branch and one PR per phase, `feat/stage-1-phase-<n>`. Each checkpoint ends with the phase's PR. PRs merge with a merge commit, never squash. From Task 6 on, every PR gets a Vercel preview deploy.

**Done for every task** means all of these pass, with the real output reported: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Tasks with end-to-end coverage also run `npm run test:e2e`. Component files mean `<Name>.tsx`, `<Name>.module.css` and `<Name>.test.tsx` in `components/<Name>/`.

---

## Phase 1: Foundation

### Task 1: Test and tooling setup
**Description:** Add the test stack and npm scripts the spec names, so every later task can be verified.

**Acceptance criteria:**
- [x] `npm run typecheck`, `npm test`, `npm run test:watch` and `npm run test:e2e` exist and run.
- [x] One real smoke test per runner: Vitest renders the current homepage, and Playwright loads `/` with no console errors.
- [x] `.env.example` lists every secret name from the spec, with no values. `.gitignore` covers `.env*.local` and `*.generated.json`.

**Verification:** all four scripts pass. `npm run build` passes.

**Dependencies:** none

**Files:** `package.json`, `vitest.config.mts`, `vitest.setup.ts`, `app/page.test.tsx`, `playwright.config.ts`, `e2e/smoke.spec.ts`, `.env.example`, `.gitignore`

**New dev dependencies (named in the spec):** vitest, @vitejs/plugin-react, vite-tsconfig-paths, jsdom, @testing-library/react, @testing-library/dom, @testing-library/user-event, @testing-library/jest-dom, @playwright/test, and @types/node bumped to 24 (per the bundled Next.js Vitest guide). `@axe-core/playwright` is added in Task 11. Task 17 runs its script with plain `node` (Node 22.18+ runs TypeScript natively), so `tsx` is not added.

**Size:** M

### Task 2: CV source in the repo
**Description:** Get the 2026-12-16 CV from the "Sciolla Dev" folder in Google Drive. Chris confirms it's the phone-free version before it goes in `public/`.

**Acceptance criteria:**
- [x] Chris has confirmed the PDF has no phone number.
- [x] `public/chris-sciolla-cv.pdf` is served at `/chris-sciolla-cv.pdf`.
- [x] The CV's facts are available for Task 4's fixtures. The committed PDF is the source, so no separate notes file is kept.

**Verification:** manual: open `/chris-sciolla-cv.pdf` in `npm run dev`.

**Dependencies:** none

**Files:** `public/chris-sciolla-cv.pdf`

**Size:** XS

### Task 3: Design tokens, fonts and root layout
**Description:** Every spec token becomes a CSS custom property. Schibsted Grotesk and IBM Plex Mono (chosen 2026-12-17) load through `next/font`. The root layout applies them.

**Acceptance criteria:**
- [x] `app/tokens.css` defines every token in the spec table (`color.ink` → `--color-ink`, and so on).
- [x] The sans and mono families are chosen with Impeccable. Three pairings were shown to Chris on the design canvas, and he picked A: Schibsted Grotesk + IBM Plex Mono.
- [x] Both fonts are self-hosted through `next/font`, with only the weights used.
- [x] Browser surfaces are themed: text selection, caret and focus ring. Headings get `text-wrap: balance` and body copy `text-wrap: pretty`.
- [x] The root layout sets `lang="en"`, both fonts, the base body styles and the focus ring (2px ink outline, 2px offset). The create-next-app metadata is gone.

**Verification:** build passes. Manual: the focus ring shows on Tab in dev.

**Dependencies:** Task 1

**Files:** `app/tokens.css`, `app/globals.css`, `app/layout.tsx`, `app/fonts.ts`

**Size:** S

### Task 4: Typed content client with fixtures
_Done before the CMS moved to Sanity (2026-12-18). Task 21 replaces its Contentful path._

**Description:** `lib/content` exposes one function per read (`getHomePage()`, `getCaseStudyPage(slug)`, `getSiteSettings()`). It reads Contentful when credentials exist and `fixtures.json` otherwise. Every read is cached with the `content` tag.

**Acceptance criteria:**
- [x] `types.ts` matches the spec's content model field for field.
- [x] `fixtures.json` holds all homepage and Hootsuite case study content, written from CV facts only, with `[Chris: …]` placeholders where the spec says. Build log fixtures are placeholders until Task 24.
- [x] Without credentials, reads return fixtures. With `CONTENT_SOURCE=contentful` set and credentials missing, the build throws. `CONTENT_SOURCE=fixtures` forces fixtures even when credentials exist (tests, and local work before the space is seeded).

**Verification:** unit tests cover the fixture path and the `CONTENT_SOURCE=contentful`-without-credentials error. Build passes.

**Dependencies:** Task 2

**Files:** `lib/content/types.ts`, `lib/content/client.ts`, `lib/content/contentful.ts`, `lib/content/fixtures.json`, `lib/content/client.test.ts`, `playwright.config.ts`, `.env.example`

**New dependency:** contentful

**Size:** M

### Task 5: i18n messages and pseudo-locale
**Description:** Message files for UI chrome, a `t()` lookup, and the `pseudo()` generator.

**Acceptance criteria:**
- [x] `messages/en.json`, `de.json` and `ar.json` hold the UI chrome strings: nav, X-ray labels, aria labels, "sample data" and the Lab demo strings.
- [x] `pseudo()` is deterministic, accents letters, adds about 40% length with middle dots, and wraps the result in brackets.
- [x] `t("en-XA", id)` returns `pseudo(t("en", id))`. With `NEXT_PUBLIC_PSEUDO_LOCALE=1`, UI chrome renders in `en-XA` site-wide.

**Verification:** unit tests for `pseudo()` (determinism, length, brackets) and for `t()` fallback.

**Dependencies:** Task 1

**Files:** `lib/i18n/messages/{en,de,ar}.json`, `lib/i18n/index.ts`, `lib/i18n/pseudo.ts`, `lib/i18n/i18n.test.ts`

**Size:** S

### Task 6: Vercel project and preview deploys
**Description:** Done with Chris; each step is asked first. Create the Vercel project and link it to the GitHub repo, so every PR gets a preview deploy. No domain, DNS or email yet: those wait for Task 25.

**Acceptance criteria:**
- [x] The Vercel project `sciolla-dev` (personal team `chrisskis-projects`) is linked to the repo and uses Node.js 26. Every pushed branch gets a preview URL on the PR.
- [x] Preview and production builds pass on fixtures, without Contentful credentials. `CONTENT_SOURCE` is not set yet.
- [x] Vercel Authentication protects every deployment except custom domains, so nothing is public before launch, the `.vercel.app` production address included.

**Verification:** the Phase 1 PR shows a working preview URL. Manual: the preview renders the root layout with the new fonts.

**Dependencies:** Tasks 3, 4

**Files:** none in the repo (configuration only)

**Size:** XS

### Checkpoint 1: Foundation
- [x] All checks pass.
- [x] Chris approves the fonts.
- [x] Chris reviews the fixture copy against the CV.
- [x] The Phase 1 PR has a working preview deploy.
- [x] Open the Phase 1 PR from `feat/stage-1-phase-1` for Chris to review and merge.

---

## Phase 2: Homepage shell and X-ray

### Task 7: Homepage shell
**Description:** The homepage renders SiteNav, Hero (without X-ray) and SiteFooter from the content client, statically prerendered.

**Acceptance criteria:**
- [x] SiteNav shows "Chris Sciolla" and the Work, Lab, Build log, About and Contact anchor links. It wraps on narrow screens.
- [x] Hero shows the headline and intro from the CMS, with no eyebrow. SiteFooter shows the headline, email link, GitHub and LinkedIn links, and "Built with Next.js".
- [x] `next build` lists `/` as static or partially prerendered, not dynamic.

**Verification:** component tests by role and visible text. Build output checked. Manual: compare against the Homepage artboard at 1440px and 390px.

**Dependencies:** Tasks 3, 4, 5

**Files:** `components/SiteNav/*`, `components/Hero/*`, `components/SiteFooter/*`, `app/page.tsx`

**Size:** M

### Task 8: X-ray core and Components layer
**Description:** XrayProvider, XrayFrame and XrayToggle, with URL sync. Turning on the Components layer outlines and tags SiteNav, Hero, XrayToggle and SiteFooter.

**Acceptance criteria:**
- [x] Six `aria-pressed` buttons in a labelled group, each at least 44px tall. Only the clicked button is pressed.
- [x] `?xray=components` opens with the layer on and no hydration warning. Toggling updates the URL without adding history entries. Unknown values fall back to off.
- [x] With Components on, each frame shows its tag and a dashed outline. With it off, no tags are in the DOM.

**Verification:** component tests from the spec's first two X-ray bullets. End-to-end: `/?xray=components` loads with no console warnings.

**Dependencies:** Task 7

**Files:** `components/xray/XrayProvider.tsx`, `components/xray/XrayFrame.tsx`, `components/xray/XrayToggle.tsx` (+ `.module.css`), `components/xray/xray.test.tsx`, `e2e/xray.spec.ts`

**Size:** M

### Task 9: Tokens layer
**Description:** Hand-placed orange token chips plus the swatch row inside XrayToggle.

**Acceptance criteria:**
- [x] Chips sit at the hero headline (type token) and section edges (spacing token), where the X-ray artboard shows them.
- [x] The swatch row lists every `color.*` and `layer.*` token, with names matching `tokens.css`.
- [x] Chips are absolutely positioned and cause no layout shift.

**Verification:** component test: Tokens on shows the chips and swatches, off removes them.

**Dependencies:** Task 8

**Files:** `components/xray/TokenChip.tsx`, `components/xray/TokenSwatches.tsx`, `components/Hero/Hero.tsx`, `components/xray/xray.test.tsx`

**Size:** S

### Task 10: Content layer
**Description:** A teal panel showing the hero's CMS entry, with an editable headline field that updates the page locally.

**Acceptance criteria:**
- [x] The panel shows the content type `pageHero`, and each field's name and type.
- [x] Typing in the labelled headline field changes the visible headline. Nothing is written to the CMS.
- [x] Turning the layer off keeps the edited headline and leaves the page usable.

**Verification:** component test from the spec's Content bullet.

**Dependencies:** Task 8

**Files:** `components/xray/ContentPanel.tsx` (+ `.module.css`), `components/Hero/HeroHeadline.tsx`, `components/xray/xray.test.tsx`

**Size:** S

### Task 11: Locale layer, All, motion and announcements
**Description:** The Locale layer, the All option, the 150ms fade with reduced-motion support, and a polite live region.

**Acceptance criteria:**
- [x] Locale on: the hero headline is `pseudo(headline)`, with a purple tag explaining it.
- [x] All turns on every layer at once. Layers fade in over 150ms, or instantly under `prefers-reduced-motion`.
- [x] Changing the layer announces it once, for example "Components layer on".

**Verification:** component test from the spec's Locale bullet. End-to-end tests: layout shift (measured as CLS, so shifts within 500ms of a click don't count; Chris decided this because the swatches and CMS panel grow the X-ray panel), no horizontal scroll at 390px, no duplicate IDs, and axe passes with off and with All.

**Dependencies:** Tasks 9, 10

**Files:** `components/Hero/HeroHeadline.tsx`, `components/xray/XrayToggle.tsx`, `components/xray/xray.module.css`, `e2e/xray.spec.ts`

**Size:** S

### Checkpoint 2: X-ray end to end
- [x] All checks pass, including end-to-end.
- [x] The homepage is still static in `next build` output.
- [x] Chris tries every layer in dev.
- [x] Open the Phase 2 PR from `feat/stage-1-phase-2` for Chris to review and merge.

---

## Phase 3: Rest of the homepage

### Task 12: Selected work
**Description:** The Selected work section with three CaseStudyCards from the CMS, each with a drawn illustration and a link to its case study section.

**Acceptance criteria:**
- [x] Three cards in a wrapping row (`flex: 1 1 320px`), each with a 200px illustration panel, meta line, title and result.
- [x] The illustrations (components, contentModel, locales) are inline SVGs with `aria-hidden="true"`.
- [x] Each card links to `/work/hootsuite#<anchor>` and is wrapped in XrayFrame.

**Verification:** component test: three cards render as links with the right hrefs.

**Dependencies:** Task 8

**Files:** `components/SelectedWork/*`, `components/CaseStudyCard/*`, `components/CaseStudyCard/illustrations.tsx`, `app/page.tsx`

**Size:** M

### Task 13: Build log and About
**Description:** The Build log section with LogEntry rows, and the About section with the intro, ExperienceItems and the CV link.

**Acceptance criteria:**
- [x] The section opens with an intro from the CMS (`page.buildLogIntro`).
- [x] LogEntry shows the date (or `[DATE]`), title, two-line body and a "made with" pill. The section links to the repo.
- [x] About shows the intro and one ExperienceItem each for Hootsuite, AviationDNA and Guru, in the order `lib/content` returns them.
- [x] The CV link points at `/chris-sciolla-cv.pdf` with the `download` attribute.

**Verification:** component tests. End-to-end: the About section lists each role, and the CV link returns a PDF.

**Dependencies:** Tasks 2, 8

**Files:** `components/BuildLog/*`, `components/LogEntry/*`, `components/About/*`, `components/ExperienceItem/*`, `app/page.tsx`

**Size:** M

### Task 14: Lab section and design-to-live slider
**Description:** The Lab section with LabTile, and the slider tile.

**Acceptance criteria:**
- [x] The section opens with an intro from the CMS (`page.labIntro`).
- [x] Lab lays out four tiles, two per row on desktop and stacked on phones (`flex: 1 1 520px`). LabTile frames carry `variant`.
- [x] A labelled native range input (0–100, default 50) clips the `aria-hidden` wireframe with `clip-path`, with a 2px split line.
- [x] The signup form doesn't submit anywhere and shows no fake success state.

**Verification:** component test: arrow keys on the slider change the wireframe's clip.

**Dependencies:** Task 8

**Files:** `components/Lab/*`, `components/LabTile/*`, `components/DesignToLive/*`, `app/page.tsx`

**Size:** M

### Task 15: Locale stress test tile
**Description:** The same small card in en, de, en-XA and ar (RTL).

**Acceptance criteria:**
- [x] Four cards with strings from `lib/i18n`, each with the right `lang`. The Arabic card has `dir="rtl"`.
- [x] The cards wrap (`flex: 1 1 200px`) and never overflow at 360px.
- [x] Only logical CSS properties are used.

**Verification:** component test: four cards, each with the expected `lang` and `dir`. End-to-end: no overflow at 360px.

**Dependencies:** Tasks 5, 14

**Files:** `components/LocaleStress/*`

**Size:** S

### Task 16: Chart tile (sample values)
**Description:** Components-per-month bar chart with the mockup's sample values.

**Acceptance criteria:**
- [x] Eight bars: the latest black, earlier ones gray, with values above and month labels below.
- [x] No visible "sample data" label (Chris's call, changed from the first plan).
- [x] `role="img"` with a text summary of the values.

**Verification:** component test: the accessible name includes the summary of values.

**Dependencies:** Task 14

**Files:** `components/ComponentChart/*`, `components/ComponentChart/sample-data.ts`

**Size:** S

### Task 17: Deploy art tile and footer hash
**Description:** A prebuild script captures the last 5 hashes. A seeded xorshift draws the 12 × 5 grid. "Next deploy" cycles the hashes, and the footer shows the current one.

**Acceptance criteria:**
- [x] `scripts/deploy-info.ts` writes the current hash (`VERCEL_GIT_COMMIT_SHA`, then `git rev-parse HEAD`, then a fixed fallback) and up to 5 recent hashes. It runs before `dev`, `build`, `test` and `typecheck`, since the app imports the generated file.
- [x] The same hash always draws the same grid, with no `Math.random()`.
- [x] "Next deploy" changes the hash shown in both the tile and the footer, through shared state.

**Verification:** unit test: the same hash gives an identical grid. Component test: Next deploy updates both hashes. End-to-end: no hydration warning.

**Dependencies:** Tasks 7, 14

**Files:** `scripts/deploy-info.ts` (+ test, + `scripts/package.json` marking it an ES module), `lib/deploy-art/xorshift.ts`, `lib/deploy-art/deploy-info.ts`, `lib/deploy-art/grid.test.ts`, `components/DeployArt/*`, `components/SiteFooter/*`, `app/layout.tsx`, `package.json`

**Size:** M

### Checkpoint 3: Homepage complete
- [x] All checks pass.
- [x] End-to-end: the whole page works by keyboard alone.
- [x] Lighthouse mobile on a production build: performance 95+, accessibility 100.
- [x] Chris compares the page against all three artboards.
- [x] Open the Phase 3 PR from `feat/stage-1-phase-3` for Chris to review and merge.

---

## Phase 4: Case study and site basics

### Task 18: Case study page
**Description:** `/work/[slug]` renders a caseStudyPage from the CMS. Stage 1 prerenders `hootsuite`.

**Acceptance criteria:**
- [x] `generateStaticParams` returns the CMS slugs. Unknown slugs call `notFound()`.
- [x] Sections render a heading, with an `id` matching `anchor` on the section so the contents list can track it, body paragraphs split on blank lines, and `[Chris: …]` placeholders where present.
- [x] Same SiteNav and SiteFooter. CV facts only, and no screenshots.

**Verification:** component test for paragraph splitting. End-to-end: each case study anchor from the fixtures (`/work/hootsuite#<anchor>`) lands on its section. Clicking a homepage card through to its section is checked in Task 26, once Phases 3 and 4 are both merged.

**Dependencies:** Task 7

**Files:** `app/work/[slug]/page.tsx`, `components/CaseStudySection/*`

**Size:** S

### Task 19: Case study diagrams
**Description:** Five redrawn SVG diagrams (system, designSystem, contentModel, contentfulApps, localization), each with a title and a text description.

**Acceptance criteria:**
- [x] Each diagram is an inline SVG with `role="img"`, `<title>` and `<desc>`. They are black and white, using tokens.
- [x] A section's `diagram` enum picks its diagram. A section without one renders no diagram.
- [x] The case study page passes axe.

**Verification:** component test: each enum renders an image with an accessible name. End-to-end: axe on `/work/hootsuite`.

**Dependencies:** Task 18

**Files:** `components/diagrams/*.tsx`, `components/CaseStudySection/CaseStudySection.tsx`

**Size:** M

### Task 20: Metadata, 404, favicon, sitemap, robots, llms.txt
**Description:** The site basics from the spec.

**Acceptance criteria:**
- [x] `generateMetadata` on the homepage and case study page sets title, description and Open Graph from the `seo` entries.
- [x] `not-found.tsx` shows a short message and a link home. `app/icon.svg` exists.
- [x] `sitemap.xml` lists `/` and the case study pages. `robots.txt` disallows `/api/`. `llms.txt` lists the pages and summaries from the CMS.

**Verification:** end-to-end: unknown path returns 404 with the page, and sitemap, robots and llms.txt are served with the right content.

**Dependencies:** Task 18

**Files:** `app/not-found.tsx`, `app/icon.svg`, `app/sitemap.ts`, `app/robots.ts`, `app/llms.txt/route.ts`

**Size:** M

### Checkpoint 4: All pages
- [x] All checks pass, including end-to-end.
- [x] Chris reviews the case study page and its placeholders.
- [x] Open the Phase 4 PR from `feat/stage-1-phase-4` for Chris to review and merge.

---

## Phase 5: Sanity operations

Starts after Phases 3 and 4 merge. Before writing code, read `SPEC-sanity.md`, the installed `next-sanity` docs, and the Cache Components skill in the next-sanity repo (`skills/sanity-live-cache-components`).

### Task 21: Schema, Studio, Sanity reads and seed
**Description:** Schema types as code, Studio embedded at `/studio` in its own route group, `lib/content` reading Sanity with GROQ, and a seed that fills the empty dataset from the fixtures. Contentful code and the `contentful` dependency go.

**Acceptance criteria:**
- [x] `sanity/schemaTypes/` defines the four document types and five object types from the spec, with its validations (seo title max 70, description 50–170, unique slugs, option lists). `siteSettings` is a singleton in Studio's structure.
- [x] `app/` is split into `(site)` and `(studio)` route groups. `/studio` renders Studio without the site's fonts, global CSS or X-ray, is marked `noindex`, and `robots.txt` disallows it. No route segment `dynamic` export (removed under Cache Components).
- [x] `lib/content` reads Sanity with GROQ projections that return the existing types. `CONTENT_SOURCE` takes `fixtures` or `sanity`; `sanity` without a project ID or dataset throws. `lib/content/contentful.ts` and the `contentful` package are removed.
- [x] `order` is removed from `CaseStudy`, `Experience`, the fixtures and `lib/content`; arrays set order.
- [x] The X-ray Content panel says `schema type: pageHero` and lists field types `string` and `text`.
- [x] `npm run cms:seed` writes every fixture document in one transaction with fixed IDs, published, and refuses to run on a non-empty dataset.
- [x] With Sanity values in `.env.local`, the dev site renders the same content from Sanity as from fixtures.
- [x] `/` is still `○` in `next build`, and its First Load JS is unchanged by Studio.

**Verification:** unit tests for `resolveSource` with Sanity variables and for the GROQ-to-type mapping on a sample response. Run the seed against the real dataset (asked first). Manual: compare the homepage with and without Sanity values, and open `/studio`.

**Dependencies:** Phases 3 and 4 merged, plus the Sanity project from Chris

**Files:** `sanity.config.ts`, `sanity/schemaTypes/*`, `sanity/seed.ts`, `app/(site)/*`, `app/(studio)/studio/[[...tool]]/page.tsx`, `lib/content/*`, `components/xray/ContentPanel.tsx`, `lib/i18n/messages/en.json`, `.env.example`, `package.json`

**New dependencies:** next-sanity, sanity, @sanity/client, styled-components (Studio peer)

**Size:** L

### Task 22: Revalidate-on-publish webhook
**Description:** `POST /api/revalidate` checks the Sanity webhook signature and revalidates the `content` tag.

**Acceptance criteria:**
- [x] A valid signature (`parseBody` from `next-sanity/webhook` with `SANITY_REVALIDATE_SECRET`) calls `revalidateTag("content", { expire: 0 })` and returns 200.
- [x] An invalid or missing signature returns 401 and revalidates nothing. A missing secret on the server returns 500.
- [x] Non-POST methods return 405.

**Verification:** unit tests for valid, invalid and missing signatures, with `revalidateTag` mocked and requests signed with a test secret.

**Dependencies:** Task 21

**Files:** `app/api/revalidate/route.ts`, `app/api/revalidate/route.test.ts`

**Size:** S

### Task 23: Draft preview and Visual Editing
**Description:** The Presentation tool in Studio previews the site in Draft Mode, with drafts and click-to-edit overlays.

**Acceptance criteria:**
- [x] `/api/draft-mode/enable` uses `defineEnableDraftMode` with a Viewer token. A request without a valid Studio preview secret doesn't enable Draft Mode.
- [x] `/api/draft-mode/disable` exits Draft Mode and redirects home.
- [x] In Draft Mode, reads use the `drafts` perspective with stega, `<VisualEditing />` shows overlays, and a banner with an exit button shows outside Presentation. Both sit in a Suspense boundary, and `/` stays `○` in `next build`.
- [x] Stega is off for metadata, static params and `llms.txt`.
- [x] The Presentation tool resolves the homepage and the case study page from their documents.

**Verification:** unit test for the disable route. Manual: an unpublished edit shows in Presentation and not on the public page, and clicking a headline in preview opens its field in Studio.

**Dependencies:** Tasks 21, 22

**Files:** `app/api/draft-mode/enable/route.ts`, `app/api/draft-mode/disable/route.ts`, `app/(site)/layout.tsx`, `components/DraftBanner/*`, `lib/content/*`, `sanity.config.ts`

**Size:** M

### Checkpoint 5: Live CMS
- [x] All checks pass.
- [x] On production, Chris publishes an edit in Studio and sees it on the public page, and a draft edit shows in Presentation without a reload and not on the public page. (Planned for the Phase 5 preview deploy, but preview URLs sit behind Vercel's login and aren't in Sanity's CORS origins, so the test moved to production.)
- [x] Open the Phase 5 PR from `feat/stage-1-phase-5` for Chris to review and merge. Follow-ups: PR #7 (Presentation refresh) and PR #8 (Sanity's Cache Components setup).

---

## Phase 6: Launch

### Task 24: Build log entries
**Description:** Write the launch build log entries from real Stage 1 work, dated from the commits that did it, and import them into Sanity with `sanity dataset import --missing`. The seed script is removed: the dataset holds real content, and fixtures become test data that isn't kept in sync with Sanity.

**Acceptance criteria:**
- [x] Entries cover real Stage 1 milestones, dated from commit dates, and each `madeWith` is accurate.
- [x] Chris reviews the entries before they're published.
- [x] Entries are published to Sanity. The fixtures keep their three entries as test data.
- [x] The seed script, its test, the `cms:seed` npm script and the direct `@sanity/client` dependency are removed.

**Verification:** component test still passes. Manual: entries show on the homepage.

**Dependencies:** Tasks 13, 21

**Files:** `sanity/seed.ts`, `sanity/seed.test.ts`, `package.json`, `.env.example`, SPEC.md

**Size:** XS

### Task 25: Vercel, domain and email
**Description:** Done with Chris; each step is asked first. The Vercel project already exists (Task 6). Check the production env vars, point sciolla.dev at Vercel through Cloudflare DNS, set up chris@sciolla.dev forwarding, point the Sanity webhook at production, and add the production origin to the Sanity project's CORS origins (with credentials) and the Presentation tool.

**Acceptance criteria:**
- [x] A production deploy at sciolla.dev renders Sanity content. The footer hash matches the deployed commit.
- [x] Mail to chris@sciolla.dev reaches Chris.
- [x] The Sanity publish webhook points at production, and Presentation previews production from `/studio`. Both work.

**Verification:** `dig sciolla.dev`, a test email, and a publish/preview round trip on production.

**Dependencies:** Checkpoint 5

**Files:** none in the repo (configuration only)

**Size:** S

### Task 26: Launch audit
**Description:** Run every success criterion in SPEC.md against production.

**Acceptance criteria:**
- [x] Every SPEC.md success criterion is checked, with its result recorded.
- [x] Lighthouse mobile on production: performance 95+, accessibility 100.
- [ ] The translator's German, Italian and Arabic corrections are applied. Open at launch: the translations aren't back yet.

**Verification:** the full check suite plus Lighthouse reports.

**Dependencies:** Tasks 24, 25

**Files:** `lib/i18n/messages/{de,ar}.json` if corrections come back

**Size:** S

**Results (2026-12-21, production at `6d28bf5`):**
- Local: lint, typecheck, 100 unit tests, `next build` (`/` is `○`) and 43 end-to-end tests pass. The build prints a known warning: the CSS parser doesn't recognize `:target-current` in the case study contents list. It doesn't fail the build.
- Lighthouse mobile on `/` and `/work/hootsuite`: 100 for performance, accessibility, best practices and SEO. LCP 1.0 s, CLS 0.
- The 43 end-to-end tests also pass against https://sciolla.dev: X-ray, keyboard, Lab tiles, deploy art hydration, sections, CV download, case study, metadata, 404, favicon, sitemap, robots.txt, llms.txt, axe.
- Extra production checks pass: each of the six X-ray layers opens from `?xray=` with its button pressed and no console errors or warnings; no horizontal scroll at 360, 390, 768, 1024, 1440 and 1920px on `/` and `/work/hootsuite`, with X-ray off and all on.
- Builds with `CONTENT_SOURCE=fixtures` and no `.env.local`.
- The live case study text matches the CV-checked fixture copy exactly, and its only images are the five SVG diagrams.
- Domain, email, and publish and preview on production: checked with Chris in Task 25.
- Chris confirmed click-to-edit overlays show in Presentation on production.
- Chris compared production screenshots at 1440px, at 390px, and with X-ray all on against the mockup artboards: they match.

### Checkpoint 6: Stage 1 complete
- [x] All SPEC.md success criteria are met and reported.
- [x] SPEC.md is updated with anything that changed during the build.
- [ ] Open the Phase 6 PR from `feat/stage-1-phase-6` for Chris to review and merge.

