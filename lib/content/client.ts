import { cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import * as sanity from "./sanity";
import type { ReadOptions, SanityConfig } from "./sanity";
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

type Source = { kind: "fixtures" } | { kind: "sanity"; config: SanityConfig };

/**
 * CONTENT_SOURCE picks where content comes from:
 * - "fixtures": always fixtures (tests, and local work before the dataset is seeded).
 * - "sanity": always Sanity; a missing project ID, dataset or (in Draft Mode)
 *   read token throws, so a misconfigured production deploy can't quietly
 *   ship fixture content.
 * - unset: Sanity when the project ID and dataset exist, fixtures otherwise.
 */
export function resolveSource(
  draft: boolean,
  env: Record<string, string | undefined> = process.env,
): Source {
  if (env.CONTENT_SOURCE === "fixtures") {
    return { kind: "fixtures" };
  }
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = env.NEXT_PUBLIC_SANITY_DATASET;
  const token = env.SANITY_API_READ_TOKEN;
  const required = env.CONTENT_SOURCE === "sanity";

  const missing = [
    !projectId && "NEXT_PUBLIC_SANITY_PROJECT_ID",
    !dataset && "NEXT_PUBLIC_SANITY_DATASET",
    draft && !token && "SANITY_API_READ_TOKEN",
  ].filter(Boolean);
  if (required && missing.length > 0) {
    throw new Error(
      `CONTENT_SOURCE is "sanity" but ${missing.join(" and ")} is not set.`,
    );
  }
  if (!projectId || !dataset) {
    return { kind: "fixtures" };
  }
  // Without a read token, Draft Mode falls back to published content.
  const readDrafts = draft && Boolean(token);
  return {
    kind: "sanity",
    config: {
      projectId,
      dataset,
      draft: readDrafts,
      ...(readDrafts && { token }),
    },
  };
}

async function currentSource(): Promise<Source> {
  // Readable inside 'use cache'. In Draft Mode, Next re-runs cached
  // functions on every request instead of caching them.
  const { isEnabled } = await draftMode();
  return resolveSource(isEnabled);
}

export async function getSiteSettings(
  options?: ReadOptions,
): Promise<SiteSettings> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = await currentSource();
  return source.kind === "sanity"
    ? sanity.getSiteSettings(source.config, options)
    : fixtures.siteSettings;
}

export async function getHomePage(options?: ReadOptions): Promise<Page> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = await currentSource();
  const page =
    source.kind === "sanity"
      ? await sanity.getPage(source.config, "home", options)
      : fixtures.pages.find((p) => p.slug === "home");
  if (!page) throw new Error('No page with slug "home"');
  return page;
}

export async function getBuildLog(): Promise<BuildLogEntry[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = await currentSource();
  return source.kind === "sanity"
    ? sanity.getBuildLog(source.config)
    : fixtures.buildLog;
}

export async function getCaseStudyPage(
  slug: string,
  options?: ReadOptions,
): Promise<CaseStudyPage | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = await currentSource();
  return source.kind === "sanity"
    ? sanity.getCaseStudyPage(source.config, slug, options)
    : (fixtures.caseStudyPages.find((p) => p.slug === slug) ?? null);
}

/** Published slugs only, for generateStaticParams. */
export async function getCaseStudySlugs(): Promise<string[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = resolveSource(false);
  return source.kind === "sanity"
    ? sanity.getCaseStudySlugs(source.config)
    : fixtures.caseStudyPages.map((p) => p.slug);
}
