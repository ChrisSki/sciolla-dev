import { cacheTag } from "next/cache";
import type { Locale } from "@/lib/i18n";
import * as sanity from "./sanity";
import { PUBLISHED, type FetchOptions } from "./live";
import fixturesJson from "./fixtures.json";
import type {
  BuildLogEntry,
  CaseStudyPage,
  ContentFixtures,
  Page,
  SiteSettings,
} from "./types";

/** Every CMS read carries this tag. The publish webhook revalidates it. */
export const CONTENT_TAG = "content";

const fixtures = fixturesJson as ContentFixtures;

type Source = "fixtures" | "sanity";

/**
 * Content comes from Sanity unless CONTENT_SOURCE is "fixtures" (tests, and
 * offline work). A missing project ID or dataset throws, so a misconfigured
 * deploy fails instead of quietly shipping fixture content.
 *
 * Returns the source and the options to read it with: without a read token,
 * Draft Mode falls back to published content.
 */
export function resolveSource(
  fetch: FetchOptions,
  env: Record<string, string | undefined> = process.env,
): { source: Source; fetch: FetchOptions } {
  if (env.CONTENT_SOURCE === "fixtures") {
    return { source: "fixtures", fetch };
  }
  const missing = [
    !env.NEXT_PUBLIC_SANITY_PROJECT_ID && "NEXT_PUBLIC_SANITY_PROJECT_ID",
    !env.NEXT_PUBLIC_SANITY_DATASET && "NEXT_PUBLIC_SANITY_DATASET",
  ].filter(Boolean);
  if (missing.length > 0) {
    throw new Error(
      `${missing.join(" and ")} ${missing.length > 1 ? "are" : "is"} not set. Run \`vercel env pull .env.local\`, or set CONTENT_SOURCE=fixtures to use test content.`,
    );
  }
  const draft = fetch.perspective !== "published";
  return {
    source: "sanity",
    fetch: draft && !env.SANITY_API_READ_TOKEN ? { ...fetch, perspective: "published" } : fetch,
  };
}

// Each getter is the one 'use cache' boundary for its read. Request-time
// values (Draft Mode, Studio's perspective) are resolved outside it and passed
// in, as Sanity's Cache Components guide asks. CONTENT_TAG lets the publish
// webhook revalidate everything; sanityFetch adds Sanity Live's own tags.
//
// Content with no translation in the page's language comes back in English.
// The fixtures are English only.

export async function getSiteSettings(locale: Locale, options: FetchOptions): Promise<SiteSettings> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const { source, fetch } = resolveSource(options);
  return source === "sanity" ? sanity.getSiteSettings(fetch, locale) : fixtures.siteSettings;
}

export async function getHomePage(locale: Locale, options: FetchOptions): Promise<Page> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const { source, fetch } = resolveSource(options);
  const page =
    source === "sanity"
      ? await sanity.getPage(fetch, "home", locale)
      : fixtures.pages.find((p) => p.slug === "home");
  if (!page) throw new Error('No page with slug "home"');
  return page;
}

export async function getBuildLog(locale: Locale, options: FetchOptions): Promise<BuildLogEntry[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const { source, fetch } = resolveSource(options);
  return source === "sanity" ? sanity.getBuildLog(fetch, locale) : fixtures.buildLog;
}

export async function getCaseStudyPage(
  slug: string,
  locale: Locale,
  options: FetchOptions,
): Promise<CaseStudyPage | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const { source, fetch } = resolveSource(options);
  return source === "sanity"
    ? sanity.getCaseStudyPage(fetch, slug, locale)
    : (fixtures.caseStudyPages.find((p) => p.slug === slug) ?? null);
}

/** Published slugs only, for generateStaticParams. */
export async function getCaseStudySlugs(): Promise<string[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const { source } = resolveSource(PUBLISHED);
  return source === "sanity"
    ? sanity.getCaseStudySlugs()
    : fixtures.caseStudyPages.map((p) => p.slug);
}
