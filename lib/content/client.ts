import { cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import * as contentful from "./contentful";
import type { ContentfulConfig } from "./contentful";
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

type Source =
  | { kind: "fixtures" }
  | { kind: "contentful"; config: ContentfulConfig };

/**
 * CONTENT_SOURCE picks where content comes from:
 * - "fixtures": always fixtures (tests, and local work before the space is seeded).
 * - "contentful": always Contentful; missing credentials throw, so a
 *   misconfigured production deploy can't quietly ship fixture content.
 * - unset: Contentful when credentials exist, fixtures otherwise.
 */
export function resolveSource(
  preview: boolean,
  env: Record<string, string | undefined> = process.env,
): Source {
  const tokenName = preview
    ? "CONTENTFUL_PREVIEW_TOKEN"
    : "CONTENTFUL_ACCESS_TOKEN";
  const space = env.CONTENTFUL_SPACE_ID;
  const token = env[tokenName];

  if (env.CONTENT_SOURCE === "fixtures") {
    return { kind: "fixtures" };
  }
  if (space && token) {
    return { kind: "contentful", config: { space, token, preview } };
  }
  if (env.CONTENT_SOURCE === "contentful") {
    const missing = [!space && "CONTENTFUL_SPACE_ID", !token && tokenName]
      .filter(Boolean)
      .join(" and ");
    throw new Error(
      `CONTENT_SOURCE is "contentful" but ${missing} is not set.`,
    );
  }
  return { kind: "fixtures" };
}

async function currentSource(): Promise<Source> {
  // Readable inside 'use cache'. In Draft Mode, Next re-runs cached
  // functions on every request instead of caching them.
  const { isEnabled } = await draftMode();
  return resolveSource(isEnabled);
}

const byOrder = <T extends { order: number }>(items: T[]) =>
  items.toSorted((a, b) => a.order - b.order);

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = await currentSource();
  return source.kind === "contentful"
    ? contentful.getSiteSettings(source.config)
    : fixtures.siteSettings;
}

export async function getHomePage(): Promise<Page> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = await currentSource();
  const page =
    source.kind === "contentful"
      ? await contentful.getPage(source.config, "home")
      : fixtures.pages.find((p) => p.slug === "home");
  if (!page) throw new Error('No page with slug "home"');
  return {
    ...page,
    caseStudies: byOrder(page.caseStudies),
    experience: byOrder(page.experience),
  };
}

export async function getBuildLog(): Promise<BuildLogEntry[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = await currentSource();
  return source.kind === "contentful"
    ? contentful.getBuildLog(source.config)
    : fixtures.buildLog;
}

export async function getCaseStudyPage(
  slug: string,
): Promise<CaseStudyPage | null> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = await currentSource();
  return source.kind === "contentful"
    ? contentful.getCaseStudyPage(source.config, slug)
    : (fixtures.caseStudyPages.find((p) => p.slug === slug) ?? null);
}

/** Published slugs only, for generateStaticParams. */
export async function getCaseStudySlugs(): Promise<string[]> {
  "use cache";
  cacheTag(CONTENT_TAG);
  const source = resolveSource(false);
  return source.kind === "contentful"
    ? contentful.getCaseStudySlugs(source.config)
    : fixtures.caseStudyPages.map((p) => p.slug);
}
