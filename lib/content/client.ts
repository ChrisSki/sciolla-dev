import { cacheTag } from "next/cache";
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
 * CONTENT_SOURCE picks where content comes from:
 * - "fixtures": always fixtures (tests, and local work before the dataset is seeded).
 * - "sanity": always Sanity; a missing project ID, dataset or (in Draft Mode)
 *   read token throws, so a misconfigured production deploy can't quietly
 *   ship fixture content.
 * - unset: Sanity when the project ID and dataset exist, fixtures otherwise.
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
  const draft = fetch.perspective !== "published";
  const missing = [
    !env.NEXT_PUBLIC_SANITY_PROJECT_ID && "NEXT_PUBLIC_SANITY_PROJECT_ID",
    !env.NEXT_PUBLIC_SANITY_DATASET && "NEXT_PUBLIC_SANITY_DATASET",
    draft && !env.SANITY_API_READ_TOKEN && "SANITY_API_READ_TOKEN",
  ].filter(Boolean);
  if (env.CONTENT_SOURCE === "sanity" && missing.length > 0) {
    throw new Error(
      `CONTENT_SOURCE is "sanity" but ${missing.join(" and ")} is not set.`,
    );
  }
  if (!env.NEXT_PUBLIC_SANITY_PROJECT_ID || !env.NEXT_PUBLIC_SANITY_DATASET) {
    return { source: "fixtures", fetch };
  }
  return {
    source: "sanity",
    fetch: draft && !env.SANITY_API_READ_TOKEN ? { ...fetch, perspective: "published" } : fetch,
  };
}

// Each getter is the one 'use cache' boundary for its read. Request-time
// values (Draft Mode, Studio's perspective) are resolved outside it and passed
// in, as Sanity's Cache Components guide asks. CONTENT_TAG lets the publish
// webhook revalidate everything; sanityFetch adds Sanity Live's own tags.

export async function getSiteSettings(options: FetchOptions): Promise<SiteSettings> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const { source, fetch } = resolveSource(options);
  return source === "sanity" ? sanity.getSiteSettings(fetch) : fixtures.siteSettings;
}

export async function getHomePage(options: FetchOptions): Promise<Page> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const { source, fetch } = resolveSource(options);
  const page =
    source === "sanity"
      ? await sanity.getPage(fetch, "home")
      : fixtures.pages.find((p) => p.slug === "home");
  if (!page) throw new Error('No page with slug "home"');
  return page;
}

export async function getBuildLog(options: FetchOptions): Promise<BuildLogEntry[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const { source, fetch } = resolveSource(options);
  return source === "sanity" ? sanity.getBuildLog(fetch) : fixtures.buildLog;
}

export async function getCaseStudyPage(
  slug: string,
  options: FetchOptions,
): Promise<CaseStudyPage | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const { source, fetch } = resolveSource(options);
  return source === "sanity"
    ? sanity.getCaseStudyPage(fetch, slug)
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
