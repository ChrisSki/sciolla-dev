import { beforeEach, describe, expect, test, vi } from "vitest";
import fixtures from "./fixtures.json";

vi.mock("next/cache", () => ({ cacheTag: vi.fn() }));

const { PUBLISHED } = await import("./live");

const {
  getBuildLog,
  getCaseStudyPage,
  getCaseStudySlugs,
  getHomePage,
  getSiteSettings,
  resolveSource,
} = await import("./client");

beforeEach(() => {
  vi.unstubAllEnvs();
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "");
  vi.stubEnv("SANITY_API_READ_TOKEN", "");
  vi.stubEnv("CONTENT_SOURCE", "fixtures");
});

describe("with CONTENT_SOURCE=fixtures", () => {
  test("the homepage reads the fixtures, with cards and roles in order", async () => {
    const page = await getHomePage("en", PUBLISHED);

    expect(page.hero.headline).toBe(
      "I’m Chris Sciolla. I build marketing sites, and the components, tokens, content models and localization behind them.",
    );
    expect(page.caseStudies.map((c) => c.anchor)).toEqual(
      fixtures.pages[0].caseStudies.map((c) => c.anchor),
    );
    expect(page.experience.map((e) => e.name)).toEqual([
      "Hootsuite",
      "AviationDNA",
      "Guru",
    ]);
  });

  test("site settings, build log and the case study page come from fixtures", async () => {
    expect((await getSiteSettings("en", PUBLISHED)).email).toBe("chris@sciolla.dev");
    expect((await getBuildLog("en", PUBLISHED)).length).toBeGreaterThan(0);
    expect((await getCaseStudyPage("hootsuite", "en", PUBLISHED))?.title).toBeTruthy();
    expect(await getCaseStudySlugs()).toEqual(["hootsuite"]);
  });

  test("an unknown case study slug returns nothing", async () => {
    expect(await getCaseStudyPage("not-a-page", "en", PUBLISHED)).toBeNull();
  });
});

describe("choosing the content source", () => {
  const sanityEnv = {
    NEXT_PUBLIC_SANITY_PROJECT_ID: "project",
    NEXT_PUBLIC_SANITY_DATASET: "production",
    SANITY_API_READ_TOKEN: "viewer",
  };
  const DRAFTS = { perspective: "drafts", stega: true } as const;

  test("a missing project ID and dataset fail loudly instead of falling back to fixtures", () => {
    expect(() => resolveSource(PUBLISHED, {})).toThrow(
      /NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET/,
    );
  });

  test("a missing dataset alone also fails", () => {
    const env = { ...sanityEnv, NEXT_PUBLIC_SANITY_DATASET: "" };

    expect(() => resolveSource(PUBLISHED, env)).toThrow(/NEXT_PUBLIC_SANITY_DATASET/);
  });

  test("published reads and drafts both come from Sanity when it's set up", () => {
    expect(resolveSource(PUBLISHED, sanityEnv)).toEqual({ source: "sanity", fetch: PUBLISHED });
    expect(resolveSource(DRAFTS, sanityEnv)).toEqual({ source: "sanity", fetch: DRAFTS });
  });

  test("CONTENT_SOURCE=fixtures uses fixtures even when Sanity is set up", () => {
    expect(resolveSource(PUBLISHED, { ...sanityEnv, CONTENT_SOURCE: "fixtures" }).source).toBe(
      "fixtures",
    );
  });

  test("draft mode without a read token shows published content", () => {
    const env = { ...sanityEnv, SANITY_API_READ_TOKEN: "" };

    expect(resolveSource(DRAFTS, env)).toEqual({
      source: "sanity",
      fetch: { perspective: "published", stega: true },
    });
  });
});

describe("fixture content follows the content model", () => {
  const seoEntries = [
    ...fixtures.pages.map((p) => p.seo),
    ...fixtures.caseStudyPages.map((p) => p.seo),
  ];

  test.each(seoEntries)("SEO for $title fits the length limits", (seo) => {
    expect(seo.title.length).toBeLessThanOrEqual(70);
    expect(seo.description.length).toBeGreaterThanOrEqual(50);
    expect(seo.description.length).toBeLessThanOrEqual(170);
  });

  test("every case study card points at a section on the case study page", () => {
    const anchors = fixtures.caseStudyPages
      .find((p) => p.slug === "hootsuite")
      ?.sections.map((s) => s.anchor);

    for (const card of fixtures.pages[0].caseStudies) {
      expect(anchors).toContain(card.anchor);
    }
  });

  test("no phone number appears anywhere in the content", () => {
    expect(JSON.stringify(fixtures)).not.toMatch(
      /\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/,
    );
  });
});
