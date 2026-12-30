# Spec: sciolla.dev — V1 (Stage 1)

Status: proposed (2026-12-16)

Source: Chris's private build doc, as of 2026-12-16. This file is the in-repo spec for **Stage 1 only**. Stage 2 items are listed under Out of Scope (Deferred). Each one gets its own delta spec, `SPEC-<slug>.md` at the repo root, when it starts.

Design reference: Chris's private design mockup. Ask Chris for access if you can't open it. Its artboards are Homepage (1440px), Homepage · X-ray on, and Homepage · phone (390px). Its markup (`project/Main.dc.html`) is reference only, not production code.

**Where the mockup and Impeccable's craft rules disagree, Impeccable wins** (decided 2026-12-17). Three changes follow from that. The hero has no eyebrow label. Sections have no 01–04 numbers. Monospace is used only for code and data, never for decorative labels.

---

## Objective

Build Chris Sciolla's personal site as a one-page portfolio that explains how it was built while you use it.

**Audience:** hiring managers for marketing front-end roles.

**What the site has to prove:** the site itself is the evidence for what these roles ask for: design system work, headless CMS, interactive pieces and data visualization, CSS motion, localization, and AI-assisted development.

**Stage 1 goal:** ship a credible, polished site Chris can link in his application. A rough interaction undercuts the whole pitch, so every piece that ships must be finished.

### User stories

- As a recruiter, I can skim the default black-and-white page in 30 seconds and understand who Chris is, what he built, and how to contact him.
- As a hiring manager, I can turn on X-ray and see how the page is built: components, design tokens, CMS content and localization, drawn over the real page.
- As a hiring manager, I can send a colleague a link like `/?xray=components` that opens with that layer on.
- As a hiring manager, I can open the Hootsuite case study and read the problem, decisions, tradeoffs and results.
- As a visitor using a keyboard, a screen reader or a phone, I can use everything on the page.
- As Chris, I can publish in Sanity Studio and see the live site update, and preview drafts on the page before publishing.

### Stage 1 scope

1. **Homepage:** SiteNav, Hero, Selected work, Lab (all four tiles), Build log, About, SiteFooter.
2. **X-ray system:** five layers plus All, mirrored in the URL.
3. **Lab:** deploy replay, blast radius chart of the repo's files, design-to-live slider, locale stress test.
4. **Case study page** at `/work/hootsuite`, linked from each CaseStudyCard to its section.
5. **Sanity operations:** schema as code with an embedded Studio at `/studio`, draft preview with Visual Editing, revalidate on publish.
6. **Site basics:** metadata and Open Graph, sitemap, robots.txt, llms.txt, 404 page, favicon.
7. **Launch:** live on Vercel at sciolla.dev, with chris@sciolla.dev forwarding to Chris's inbox.

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 16.5.2, App Router, `cacheComponents: true` and `partialPrefetching: true` (already set in `next.config.ts`) |
| UI | React 19.3, TypeScript 5 (strict) |
| Styling | CSS Modules plus global CSS custom properties for tokens. |
| CMS | Sanity (embedded Studio at `/studio`, `next-sanity`, GROQ) behind a small typed client, with local JSON fixtures in the same shape. Chosen over Contentful on 2026-12-18; see [SPEC-sanity.md](SPEC-sanity.md). |
| i18n | Message files keyed by ID plus a pseudo-locale generator. No i18n library unless a need appears (ask first). |
| Fonts | Schibsted Grotesk for all text, and IBM Plex Mono for code and data only. Picked with the Impeccable skill on 2026-12-17 (pairing A on the design canvas) and self-hosted through `next/font`. The type token sizes stay as specified. |
| Unit and component tests | Vitest, Testing Library (`@testing-library/react`, `user-event`, `jest-dom`), jsdom |
| End-to-end tests | Playwright with `@axe-core/playwright` |
| Hosting | Vercel. DNS and email forwarding on Cloudflare. The domain is registered at GoDaddy, with its nameservers pointed at Cloudflare. |
| Analytics | None in Stage 1 |

**Read before writing Next.js code:** this Next.js version differs from training data. Check `node_modules/next/dist/docs/` for every API you use. Known differences that matter here:

- `revalidateTag(tag, profile)` takes two arguments. The one-argument form is deprecated.
- `'use cache'` plus `cacheTag()` replaces `unstable_cache`.
- Request-time reads (`searchParams`, `cookies`, `draftMode`) make a route dynamic under Cache Components. Keep them out of the homepage's static shell.
- Middleware is `proxy.ts`. It isn't needed in Stage 1.
- Route segment `dynamic`, `dynamicParams`, `revalidate` and `fetchCache` are removed under Cache Components. Sanity's examples that export `dynamic` need adapting.

---

## Commands

Existing:

```
Dev:       npm run dev
Build:     npm run build
Start:     npm run start
Lint:      npm run lint
```

To add in Stage 1:

```
Typecheck: npm run typecheck              # tsc --noEmit
Test:      npm test                       # vitest run
Test watch: npm run test:watch            # vitest
E2E:       npm run test:e2e               # playwright test (builds and starts the app)
```

"Done" for any task means `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e` pass, with the real output reported.

---

## Project Structure

The repo has no `src/` folder. Keep the `@/*` path alias rooted at the repo root.

```
app/
  layout.tsx                  → Root layout: fonts, tokens.css, XrayProvider, draft-mode banner
  page.tsx                    → Homepage (statically prerendered)
  work/[slug]/page.tsx        → Case study page (Stage 1 ships hootsuite)
  not-found.tsx               → 404 page
  sitemap.ts, robots.ts       → sitemap.xml, robots.txt
  llms.txt/route.ts           → llms.txt built from CMS content
  studio/[[...tool]]/page.tsx → Embedded Sanity Studio
  api/revalidate/route.ts     → Sanity publish webhook
  api/draft-mode/enable/route.ts  → Enables Draft Mode (next-sanity)
  api/draft-mode/disable/route.ts → Exits Draft Mode
  icon.svg                    → Favicon
  tokens.css                  → Every design token as a CSS custom property
components/
  <Name>/<Name>.tsx           → One folder per named component
  <Name>/<Name>.module.css
  <Name>/<Name>.test.tsx      → Component tests next to the component
  xray/                       → XrayProvider, XrayFrame, token chips
lib/
  content/                    → Typed Sanity client, GROQ queries, types, fixtures.json
  i18n/                       → messages/{en,de,it,ar}.json, pseudo.ts, getMessages
  deploy-art/                 → the recorded launch deploy, and the build’s commit hash
  site/                       → Site URL and the llms.txt builder
sanity/
  schemaTypes/                → Document and object types
sanity.config.ts              → Studio config: schema, structure, Presentation tool
sanity.cli.ts                 → Sanity CLI config (dataset import, migrations)
scripts/
  deploy-info.ts              → Build-time: current and recent commit hashes → generated JSON
  repo-map.ts                 → Build-time: source files and what they depend on → generated JSON
e2e/                          → Playwright specs
public/
  chris-sciolla-cv.pdf        → Phone-free CV (copied from the "Sciolla Dev" folder in Google Drive)
```

Generated files (deploy info JSON) are written at build time and git-ignored.

The site lives in `app/i18n/[lang]` (one copy per language, mapped to public addresses in `next.config.ts`) and Studio in the `(studio)` route group, each with its own root layout, so Studio doesn't get the site's fonts, global CSS or X-ray. The tree above shows routes, not groups.

---

## Code Style

### Coding guidance skills

Load the matching skill before writing or reviewing code, and follow it:

- **React and Next.js code** (components, hooks, pages, layouts, data fetching, rendering, bundle size): the `vercel-react-best-practices` skill (`.agents/skills/vercel-react-best-practices`).
- **HTML, CSS and browser-side code** (markup, styling, layout, browser APIs, accessibility, forms, motion, images, Core Web Vitals): the `modern-web-guidance` skill.
- **Server-only code** (build scripts, route handlers, Sanity schema and queries): no extra skill. Follow the bundled Next.js docs, the installed `next-sanity` docs and Sanity's docs.
- **Design quality** for any UI work: the Impeccable skill's craft rules. Where they conflict with the mockup, Impeccable wins. This includes themed browser surfaces (text selection, focus ring, caret), `text-wrap: balance` on headings and `text-wrap: pretty` on body copy.
- **Next.js APIs:** the bundled docs in `node_modules/next/dist/docs/` still decide how an API works in this version. If a skill's advice conflicts with them, the bundled docs win, and the conflict gets flagged to Chris.

### Conventions

Match what `create-next-app` set up: double quotes, semicolons, 2-space indent, function components, named exports for components. Default exports only where Next.js requires them (pages, layouts, route files).

- Components: PascalCase folder and file. The `name` passed to XrayFrame is the component's exact name, so the overlay and the code always agree.
- CSS: CSS Modules, camelCase class names. Every value comes from a token custom property. Use logical properties (`margin-inline`, `padding-inline`, `inset-inline-start`), never `left`/`right` for layout.
- Server Components by default. `"use client"` only on the leaves that need state or events: XrayProvider, HeroIntroduction, Lab tiles.
- Content is fetched in Server Components through `lib/content`. Components receive plain typed props, never Sanity documents or client objects.

```tsx
// components/Hero/Hero.tsx
import { XrayFrame } from "@/components/xray/XrayFrame";
import type { PageHero } from "@/lib/content/types";
import { HeroIntroduction } from "./HeroIntroduction";
import styles from "./Hero.module.css";

export function Hero({ hero }: { hero: PageHero }) {
  return (
    <XrayFrame name="Hero" as="section" className={styles.hero}>
      <HeroIntroduction hero={hero} />
    </XrayFrame>
  );
}
```

```css
/* components/Hero/Hero.module.css */
.hero {
  padding-block: var(--space-section);
}

.intro {
  margin-block-start: 32px;
  max-inline-size: 60ch;
  font: var(--type-body-lg);
  color: var(--color-body);
  text-wrap: pretty;
}
```

---

## Design Tokens

The page is black and white. Color appears only for the X-ray layers and code snippets. Every value is a CSS custom property in `app/tokens.css`. The Tokens layer's labels use the same names: `color.ink` in labels is `--color-ink` in CSS.

| Token | Value | Use |
|---|---|---|
| color.ink | #0A0A0A | Text, borders, buttons, footer background |
| color.paper | #FFFFFF | Page background |
| color.muted | #666666 | Secondary text (5.7:1 on white) |
| color.body | #555555 | Paragraph text |
| color.line | #E5E5E5 | Dividers and card borders |
| color.surface | #F5F5F5 | Card illustration panels |
| layer.components | #2563EB | Components layer |
| layer.tokens | #C2410C | Tokens layer. Never the lighter #EA580C: it fails contrast at label sizes. |
| layer.content | #0F766E | Content layer |
| layer.locale | #7C3AED | Locale layer |
| code.* | see `app/tokens.css` | Code snippets only: the syntax colors Shiki points at |
| type.display | clamp(42px, 6vw, 76px), line height 1.02, tracking -3.5% | Case study and 404 headlines |
| type.statement | clamp(36px, 16px + 3.7vw, 64px), line height 1.14, tracking -3.5% | Hero headline |
| type.h2 | 40px, tracking -2.5% | Section titles |
| type.footer | clamp(36px, 5vw, 56px) | Footer headline |
| type.body-lg | 20px, line height 1.55 | Hero intro |
| type.meta | Schibsted Grotesk, 14px, weight 500 | Card meta lines, dates, small labels |
| type.code | IBM Plex Mono, 11–13px | Code and data only: X-ray tags, token names, CMS field names, commit hashes, locale codes |
| space.section | clamp(64px, 9vw, 112px) | Vertical padding per section |
| space.gutter | clamp(20px, 4vw, 32px) | Side padding |
| layout.max | 1200px | Content width |
| radius.card | 12px | Cards and Lab tiles |
| radius.pill | 999px | X-ray buttons and tags |

White text on every layer color passes 4.5:1.

---

## Page Structure and Components

One page, top to bottom. These names are the tags the Components layer shows.

| # | Component | Contents |
|---|---|---|
| 1 | SiteNav | Links to Work, Under the hood (the Lab), Build log, About, Contact in the middle of the nav. Same layout on mobile (wraps). The home link is `Logo`: a plane towing the initials on a banner, which unfolds into the full name on hover, focus and page load. A click drops the banner and leaves the name in black, and carries on across the trip to the homepage (2026-12-30, replacing the soft blob of 2026-12-22). |
| 2 | Hero | A headline that says who Chris is and names four skills, then the intro, then links to the work and the CV. Each skill in the headline is a button that turns on its X-ray layer and swaps the intro for that skill's proof. No eyebrow label. (Replaced the XrayToggle panel, 2026-12-23.) |
| 3 | Selected work | Section titled "Selected work". Three CaseStudyCards in a wrapping row (each `flex: 1 1 320px`). |
| 4 | CaseStudyCard | Drawn black-and-white illustration panel (200px tall), meta line (company · year), title, one-line result. Links to its section on `/work/hootsuite`. From the CMS. |
| 5 | Lab | Section titled "Under the hood"; the code, its anchor and this spec call it the Lab. A one-sentence intro from the CMS. Four LabTiles (each `flex: 1 1 520px`), stacked on phones. The strongest pieces lead: on desktop the deploy replay and the blast radius each take a row of their own, then the slider and the locale test share one. |
| 6 | LabTile | Bordered card: title, one-line description, one working piece. Variants: slider, locale, chart, generative. |
| 7 | Build log | Section titled "Build log". A one-sentence intro from the CMS. LogEntry rows: date, title, two-line description, a pill saying how it was made. Links to the repo. |
| 8 | About | Section titled "About". Short intro from the CV summary. One ExperienceItem each for Hootsuite, AviationDNA and Guru (years, name, role, one-paragraph summary). CV download link. From the CMS. |
| 9 | SiteFooter | Black band: the footer headline from siteSettings ("Let’s build something."), email link, deploy hash and "Built with Next.js", GitHub and LinkedIn links. |

The three case study cards cover Chris's Hootsuite work: design system components in Next.js, content models in Contentful, and localization with Smartling.

**Case study page** (`/work/[slug]`, Stage 1 ships `hootsuite`): the Hootsuite marketing platform as one system. Sections: overview, design system, content model, custom Contentful apps, localization, what's next. Each is written as problem, decisions, tradeoffs and result. Same SiteNav (its links point back to the homepage sections) and SiteFooter as the homepage. Components, top to bottom:

| Component | Contents |
|---|---|
| CaseStudyHeader | Link back to Selected work, the title as the page's h1, the summary, and a facts list: role, dates, stack. From the CMS. |
| CaseStudyContents | List of the section headings, linking to each section. A sticky rail beside the text on wide screens, inline under the header on phones. Marks the section in view with `aria-current` from a small `IntersectionObserver` client component, `SectionLinks` (decided 2026-12-23; replaces the CSS-only `:target-current`, which the CSS parser rejects). Without JavaScript, the links still work and the first section stays marked. |
| CaseStudySection | Heading with an `id` from `anchor`, a rich text body (bold, italic, inline code, links, subheadings, lists and code blocks), an optional diagram, and an optional result line. A paragraph that starts with `[Chris:` shows as a visibly unfinished note. |
| CodeBlock | A code snippet in a section body, highlighted on the server with Shiki so no highlighter ships to the browser. Long lines scroll inside the block. |
| CaseStudyDiagram | A redrawn black-and-white SVG in a figure: the title as a visible caption, `role="img"` with `<title>` and `<desc>`. Wider than the text column on wide screens. |

The page ends with a link back to Selected work. No stats band, pull quote or prev/next links: the CV has nothing to fill them that the sections don't already say. Code snippets are generic examples: Hootsuite code is private.

**404 page:** a short message and a link home.

---

## X-ray System

X-ray draws on top of the real elements. It never renders a second copy of the page. A second copy would mean duplicate IDs, double analytics events and twice the hydration work.

**State**

- One `XrayProvider` (React context) holds the active layer: `off | components | tokens | content | locale | all`.
- The layer is mirrored in the URL (`?xray=components`). Read it in the browser after hydration with `useSyncExternalStore`, with a server snapshot of `off`. Write it with `history.replaceState` so toggling doesn't add history entries or re-render the route. This keeps the homepage a prerendered static page with no hydration mismatch. Reading `searchParams` on the server would make the homepage render on every request instead. **Accepted cost:** a shared X-ray link shows its layer one frame after load.
- An unknown `?xray=` value falls back to `off`.
- Default is off. The controls are the skills in the hero headline: real `<button>`s with `aria-pressed`. Pressing the active one turns it off. So does the "Turn X-ray off" button, which is fixed to the bottom of the window on every page while a layer is on. A skill whose phrase isn't in the headline has no button. `all` has no button either; it works from a link.

**Layers**

| Layer | What turns on |
|---|---|
| Components | A 2px dashed blue outline on each component's root, plus a small blue tag with its name, such as `<Hero />` or `<LabTile variant="chart" />`. |
| Tokens | About one orange chip per section, each naming a different token where it is used: `color.line` on the nav border, `type.statement` above the hero headline, `space.section` in Selected work's top padding, `radius.card` on the first Lab tile's corner, `type.h2` above the Build log title, `color.body` under the About intro, and `type.footer` above the footer headline. (Was the hero and Selected work only, until 2026-12-23.) |
| Content | Teal dotted outlines on the hero's text and each case study card's result, with a small tag naming the CMS field and its type, such as `headline · string`. (Replaced the panel with an editable headline, 2026-12-23.) |
| Locale | The hero headline switches to the en-XA pseudo-locale, with a purple tag explaining it. |
| All | Every layer at once. |

**How components join in**

- Each named component wraps its root in `XrayFrame` with a `name` prop (and `variant` where it has one). XrayFrame renders the real root element, sets `data-xray-component`, applies the outline when the layer is on, and renders the tag as a child. Nothing else is duplicated.
- Outlines use `outline` with `outline-offset`, never borders, so turning a layer on never shifts layout. Tags and chips are absolutely positioned.
- Token chips are placed by hand, about one per section. Don't annotate every element automatically. A chip's value is typed into its label, so changing a token in `app/tokens.css` means updating its chip.
- Tags are decorative for sighted users. The layer change is announced once through a polite live region in `XrayProvider` (for example "Components layer on").

**Pseudo-locale**

- A real locale in `lib/i18n`, not a string hack in the Hero. Swap letters for accented forms (a→å, e→é, t→ţ and so on), pad length by about 40% with middle dots, and wrap in brackets.
- The function is pure and deterministic, so the hero headline (a CMS string) and message files both go through it.
- In X-ray it applies to the hero headline only. The full pseudo-locale also works site-wide for message-file strings behind a dev flag (`NEXT_PUBLIC_PSEUDO_LOCALE=1`), for catching layout bugs.

**Motion:** layers fade in over 150ms. With `prefers-reduced-motion: reduce` they appear instantly.

---

## Lab Pieces

Each tile runs live on the page.

**Design to live (slider)**
- A real newsletter signup component sits under a wireframe version of the same layout (gray blocks on a 16px grid).
- A native `<input type="range">` (0–100, default 50) with a visible label clips the wireframe with `clip-path: inset(0 X% 0 0)`. A 2px black line marks the split.
- Works by keyboard. The wireframe layer is `aria-hidden`.
- The signup form is a demo: it does not submit anywhere. It must not look like it collected an email (no fake success state, or a clear "demo" note).

**Locale stress test (locale)**
- One small card (title plus button) shown four times: English, German, Italian, and Arabic with `dir="rtl"` and `lang` set on each card.
- Strings come from `lib/i18n` message files, not hard-coded markup.
- Cards sit in a wrapping row (each `flex: 1 1 200px`) so long strings never overflow.
- German, Italian and Arabic are checked by a translator before launch (Chris arranges this).

**Visualized site architecture (chart)**
- Blast radius: every TypeScript and CSS file in the repo as a block, sized by lines of code and grouped into components, tests, logic and styles, with each group's share of the lines. Pick a file and everything a change to it could reach darkens, closest first.
- The data is real. `scripts/repo-map.ts` reads the files before each build. A link is an import, a CSS `composes`, or a file reading a token from `app/tokens.css`. It shows what a change could reach, not what would break.
- Files are picked by pressing a block or one of four example buttons. Keyboard and screen reader users get the four examples only (Chris's choice). `role="img"` names the map with the shares.
- With reduced motion, the reached files darken at once.

**Replay a deploy (generative)**
- Replays one real production deploy of this site, the launch (commit `3d7ce7f`). Press the button to ship. The live version stands on top of a slab while the next one is built on its underside: files arrive, pack into bundles, get checked, and prerender into miniatures of the real pages, drawn as they look today. Then the slab turns over.
- The clock shows stage times from Vercel's build log. Playback is paced to about 15 seconds. File and bundle sizes are real. Which file goes into which bundle, which block shows which page, and the length of the flip are illustrative, and no copy says otherwise. The data and its sources are in `lib/deploy-art/launch.ts`.
- A replay can be paused, and scrubbed on the timeline.
- With reduced motion, each stage is a still that cross-fades to the next.
- Drawn on a 2D canvas as a pure function of time, with no dependencies. It pauses when scrolled out of view.
- The footer shows the build's own commit, captured by `scripts/deploy-info.ts` from `VERCEL_GIT_COMMIT_SHA`, then `git rev-parse HEAD`, then a fixed fallback.

---

## Content Model and Localization

All copy except the Lab's fixed demo strings and UI chrome comes from the CMS. The Content layer shows these same types and field names, so keep them in sync.

Documents are what editors create and publish. Objects live inside a document; an array of objects keeps the order editors drag them into.

| Schema type | Kind | Fields |
|---|---|---|
| siteSettings | document (singleton) | name, email, githubUrl, linkedinUrl, repoUrl, navWork, navLab, navBuildLog, navAbout, navContact, footerHeadline (all string) |
| page | document | slug (unique), seo (seo), hero (pageHero), workTitle (string), caseStudies (array of caseStudy), labTitle (string), labIntro (text), buildLogTitle (string), buildLogIntro (text), aboutTitle (string), aboutIntro (text), experience (array of experience) |
| caseStudyPage | document | slug (unique), title (string), summary (text), role (string), dates (string), stack (array of string), seo (seo), sections (array of caseStudySection) |
| buildLogEntry | document | date (date, optional: shows [DATE] until set), title (string), body (text), madeWith (string from a list: Claude Code, Claude Code + hand edits, Hand written) |
| seo | object | title (string, max 70), description (text, 50–170) |
| pageHero | object | headline (string), intro (text), skills (array of heroSkill) |
| heroSkill | object | phrase (string, words from the headline), layer (string from a list: components, tokens, content, locale), proof (text) |
| caseStudy | object | company, year, title (string), result (text), illustration (string from a list: components, contentModel, locales), anchor (slug of its section on the case study page) |
| experience | object | name, role, years (string), body (text) |
| caseStudySection | object | heading (string), anchor (slug), body (Portable Text, with `code` blocks from `@sanity/code-input`), diagram (string from a list: system, designSystem, contentModel, contentfulApps, localization; optional), result (text, one sentence from the CV; optional) |

Order comes from array position. `lib/content/types.ts` mirrors this table: Phase 5 removes the `order` fields that the Contentful model needed.

**CMS vs message files:** editorial copy (headlines, section titles and their nav links, intros, case studies, log entries, About, footer headline) lives in the CMS. UI chrome (the language menu, X-ray button labels and hints, aria labels, Lab demo strings) lives in message files, so the pseudo-locale can be generated from `en` automatically.

**Locales:** `en` (default), `de`, `it`, `ar`, `en-XA` (pseudo). Only `en` ships as a public site. `de`, `it` and `ar` feed the Lab's locale card. `en-XA` feeds the X-ray Locale layer and the dev flag.

**Translated content:** each translation is its own document with a `language` field (`it`, `de`). English documents leave it unset. A translated `page` or `caseStudyPage` keeps the English slug. A translated `buildLogEntry` has the English entry's ID plus the language (`buildLogEntry-11-it`). Queries prefer the page's language and fall back to the English document. Studio lists translations under **Translations**.

---

## CMS Operations

- **Model as code:** schema types in `sanity/schemaTypes/`, registered in `sanity.config.ts`, with the validations from the content model. Studio is embedded at `/studio`, disallowed in `robots.txt` and marked `noindex`. Later content changes use `sanity migration`.
- **Content lives in Sanity.** The dataset was filled once from the fixtures in Phase 5. The seed script was removed in Phase 6: content is edited in Studio, and one-off bulk adds use `sanity dataset import --missing`, which skips document IDs that already exist.
- **Fixtures:** `lib/content/fixtures.json` is test data in the same shape as Sanity content, not a copy of it, and isn't kept in sync. The site reads Sanity by default. `CONTENT_SOURCE=fixtures` switches to the fixtures, so tests and offline work don't touch live content. Tests always use fixtures. Without `CONTENT_SOURCE=fixtures`, a missing project ID or dataset throws, so a misconfigured deploy fails instead of quietly shipping test content. Nothing needs setting on Vercel. (Changed in Phase 6: before, a missing project ID fell back to fixtures unless `CONTENT_SOURCE=sanity` was set.)
- **Reads:** GROQ queries through `@sanity/client`, with projections that return the plain types in `lib/content/types.ts`. Published reads use the CDN and need no token: the dataset is public, like the site.
- **Caching:** every CMS read runs in a `'use cache'` function tagged with one content tag (`content`).
- **Revalidate on publish:** a GROQ-powered Sanity webhook on publish and unpublish calls `POST /api/revalidate`. `parseBody` from `next-sanity/webhook` checks its signature against `SANITY_REVALIDATE_SECRET`. A valid signature calls `revalidateTag("content", { expire: 0 })`, so the next visit gets published content, not a stale copy. An invalid or missing signature returns 401 and revalidates nothing.
- **Draft preview:** the Presentation tool in Studio shows the site in an iframe and opens `/api/draft-mode/enable`, built with `defineEnableDraftMode` from `next-sanity/draft-mode`, which checks the request against Studio's preview secret using a Viewer token. It must only redirect within this site: if the library doesn't guarantee that, the route adds the check. Content reads follow Sanity's setup for Cache Components: `defineLive` with `sanityFetch`, and `<SanityLive />` in the site layout, which refreshes the preview when drafts change and revalidates published content. Pages resolve Draft Mode outside `'use cache'` and pass the perspective and stega into the cached reads. In Draft Mode, reads use the `drafts` perspective with stega encoding, and `<VisualEditing />` adds click-to-edit overlays. The draft banner (with an exit button that posts to `/api/draft-mode/disable`) is hidden inside Presentation, where exiting would cut Studio's connection. These render inside a Suspense boundary, so pages keep their static shell. Visitors download `<SanityLive />` (about 1.5 kB gzipped) but none of the overlay or banner code or CSS. Stega is off for metadata, static params, `llms.txt` and anything used as an ID, link or lookup key. See [docs/visual-editing.md](docs/visual-editing.md).
- **Secrets and config** (Vercel environment variables only, never in git): `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET` (public by design, Studio needs them in the browser), `SANITY_API_READ_TOKEN` (Viewer, for drafts), `SANITY_REVALIDATE_SECRET`. Commit a `.env.example` with names only.

---

## Site Basics

- Title, description and Open Graph tags on every page, from the CMS `seo` entries.
- `sitemap.xml` and `robots.txt` (`/api/` disallowed).
- `llms.txt` index built from the same CMS content.
- A 404 page and a favicon.
- No analytics.

---

## Facts and Constraints

- **Every claim comes from Chris's CV.** The source is the 2026-12-16 version in the "Sciolla Dev" folder in Google Drive. It is served as `/chris-sciolla-cv.pdf`, and must be the phone-free version: Chris confirms this before it is committed. Reword facts if needed, but never make them stronger. Never invent metrics, timelines, clients or claims. If a page needs a fact that isn't in the CV, ask Chris.
- **Hootsuite:** only the numbers and facts in the CV. No screenshots of internal tools, the CMS or private code. Use redrawn diagrams.
- **Contact:** chris@sciolla.dev is the public address. Never publish a phone number.
- **Brand:** don't copy the look, fonts, colors or layout of any company's site, including companies Chris is applying to. The site shows Chris's own taste.
- **Repo:** public. Readable commits. Secrets only in environment variables.
- **Dates:** only build log dates and timelines Chris confirms or the work itself records (commit dates).

**Placeholders that stay visible until Chris fills them in:**

| Placeholder | Where |
|---|---|
| `[Chris: …]` notes | Three case study sections: a design system tradeoff, a content modeling decision, and how localization strings flow to translators and back |
| `[DATE]` | Any build log entry without a confirmed date |

---

## Testing Strategy

Tests describe what a visitor does and sees. Query by role and visible text, never by class names or test IDs. No test exists just to raise coverage.

**Unit and component tests** (Vitest + Testing Library, next to the code, fixtures as content):

- Pressing each skill in the headline marks only that button as pressed, turns on only that layer's markers and shows its proof.
- With Components on, each named section shows its tag (`<Hero />`, `<CaseStudyCard />` and so on). With it off, no tags are in the page.
- With Content on, the hero's text and each card's result are tagged with their CMS field and type.
- With Locale on, the headline is bracketed, accented and longer than the English text.
- Moving the design-to-live slider by keyboard changes how much of the wireframe shows.
- In the deploy replay, a full version of the site is live at every moment, and the clock shows the recorded times.
- The pseudo-locale function is deterministic and adds roughly 40% length.
- The revalidate webhook: a valid signature revalidates; an invalid or missing one returns 401 and doesn't.
- The draft-mode enable route rejects a request without a valid Studio preview secret, and the disable route exits Draft Mode.

**End-to-end tests** (Playwright, against a production build):

- Opening `/?xray=components` loads with Components on and no hydration warnings in the console.
- Turning every layer on and off produces no layout shift in the sections below the hero.
- At 390px wide, there's no horizontal scroll with any layer on.
- An axe scan passes with X-ray off and with All on, on the homepage and the case study page.
- The whole page can be operated by keyboard alone.
- No duplicate IDs with every layer on.
- A case study card opens its section on `/work/hootsuite`. Case study diagrams have text alternatives.
- Unknown paths show the 404 page.
- `sitemap.xml`, `robots.txt` and `llms.txt` are served, and `robots.txt` disallows `/studio`.
- The About section lists each role, and the CV link downloads a PDF.
- The build log shows entries and links to the repo.

**Manual checks** (reported, not automated): Lighthouse mobile scores, visual comparison against the three artboards, translator review of German and Arabic, live publish and preview against the real Sanity dataset, and that `/studio` doesn't change the homepage's First Load JS.

---

## Boundaries

**Always**
- Read the relevant page in `node_modules/next/dist/docs/` before using a Next.js API.
- Load `vercel-react-best-practices` before writing or reviewing React code, and `modern-web-guidance` before writing HTML, CSS or browser-side code.
- Work on a feature branch. Run lint, typecheck, unit tests, build and e2e before calling a task done, and report the real results.
- Use tokens for every color, size and space value. Use logical CSS properties.
- Show the file layout and approach before a non-trivial change.
- Say so up front when an approach has a hidden cost (duplicate IDs, double events, hydration mismatches, dynamic rendering of the homepage).

**Ask first**
- Adding any dependency not named in this spec.
- Changing the content model after migration 001 has run against the real space.
- Any fact, number, date or claim not in the CV.
- Deviating from the mockup's layout, or from the X-ray architecture above.
- DNS, email forwarding, Vercel project or environment variable changes.
- Pushing, opening PRs, or deploying to production.

**Never**
- Commit to `main`, or push without Chris asking.
- Commit secrets, tokens or `.env` files.
- Publish a phone number, internal Hootsuite screenshots or private code.
- Render a second copy of the page for an overlay.
- Use `Math.random()` in anything rendered on both server and client.
- Read `searchParams` on the homepage server render.
- Invent metrics, dates, clients or claims.
- Copy another company's site styling.
- Name the companies or roles Chris is applying to anywhere in the repo, the site or commit messages. The repo is public.
- Commit links to Chris's private docs or design files.
- Delete or skip a failing test to get green.

---

## Success Criteria

Stage 1 is done when every item below is true and the actual lint, typecheck, build and test results have been reported.

- [x] The default view matches the Homepage artboard at 1440px and the phone artboard at 390px in layout, spacing and type sizes. By decision it differs in font families, has no eyebrow or section numbers, and uses monospace for code and data only.
- [x] All six X-ray buttons work, can be linked by URL, and match the X-ray artboard with All on.
- [x] No element is rendered twice to make an overlay, and there are no duplicate IDs.
- [x] The homepage is statically prerendered (`○` or partial prerender in `next build` output, not dynamic per request).
- [x] All four Lab tiles work.
- [x] The deploy replay renders the same first frame on server and client.
- [x] All copy outside the Lab demos and UI chrome comes from the CMS client, and the site builds with `CONTENT_SOURCE=fixtures` and no credentials.
- [x] Component and end-to-end tests pass.
- [x] Lighthouse mobile: performance 95+, accessibility 100.
- [x] No console errors or hydration warnings.
- [x] Works from 360px to 1920px, with no horizontal scroll at 390px.
- [x] The Hootsuite case study page is live, uses CV facts only, and has no internal screenshots.
- [x] The About section and the phone-free CV download work.
- [x] Publishing in Sanity Studio updates the live site, and draft preview shows unpublished content with click-to-edit overlays.
- [x] Sitemap, robots.txt, llms.txt, Open Graph tags, favicon and the 404 page are in place.
- [x] The site is live at sciolla.dev on Vercel, and mail to chris@sciolla.dev reaches Chris.

---

## Out of Scope (Deferred)

Stage 2, in this order. Each gets its own `SPEC-<slug>.md` at the repo root when it starts.

1. **Interactive data explainer** on public FAA or aviation data: scroll-driven or explorable, keyboard accessible, data table alternative, reduced motion, text and settings in Sanity. Deferred because the topic isn't chosen: propose two or three and get Chris's pick first.
2. **Generative piece tied to the design system**, such as Open Graph images drawn from the tokens. Deferred: not needed to apply.
3. **Sanity Studio editor tool**, such as a custom input or a validation that blocks broken publishes, written up in the build log. Deferred: Stage 1 CMS ops come first.
4. **Second public locale.** Only if Chris wants it.
5. **Polish:** view transitions, refined motion, dark mode if it fits, a final accessibility and performance audit.

Also deferred:
- Floating bottom-pill X-ray control. Stage 1 keeps the mockup's hero panel.
- An "explore" flyout in SiteNav.
- Analytics. If added later: one event per real user action, and toggling a layer never re-fires a page view.

---

## Open Questions

None for Stage 1.

### Resolved (2026-12-17)

- **Translation review:** Chris has the German and Arabic strings checked by a translator before launch.
- **Hero copy:** the mockup's headline and intro are used as-is for now.
- **Build log entries:** the agent writes the launch entries during Stage 1 and imports them into Sanity with `sanity dataset import --missing` (changed in Phase 6, when the seed was removed). Each entry describes real Stage 1 work, and its date comes from the commits that did that work. Chris writes entries himself in Sanity Studio after Stage 1.
- **Next deploy history:** the button cycles through the last 5 commit hashes. (Replaced by the deploy replay, 2026-12-22.)
- **Sanity project:** Chris creates the project and an empty public `production` dataset before Phase 5, so the seed can run against it. (Replaces the earlier Contentful space, 2026-12-18.)
