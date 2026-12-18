import { beforeEach, describe, expect, test, vi } from "vitest";
import fixtures from "./fixtures.json";

const draft = vi.hoisted(() => ({ isEnabled: false }));

vi.mock("next/cache", () => ({ cacheTag: vi.fn() }));
vi.mock("next/headers", () => ({ draftMode: async () => draft }));

const {
  getBuildLog,
  getCaseStudyPage,
  getCaseStudySlugs,
  getHomePage,
  getSiteSettings,
  resolveSource,
} = await import("./client");

beforeEach(() => {
  draft.isEnabled = false;
  vi.unstubAllEnvs();
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "");
  vi.stubEnv("NEXT_PUBLIC_SANITY_DATASET", "");
  vi.stubEnv("SANITY_API_READ_TOKEN", "");
  vi.stubEnv("CONTENT_SOURCE", "");
});

describe("without Sanity settings", () => {
  test("the homepage reads the fixtures, with cards and roles in order", async () => {
    const page = await getHomePage();

    expect(page.hero.headline).toBe(
      "I build interfaces, and the systems behind them.",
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
    expect((await getSiteSettings()).email).toBe("chris@sciolla.dev");
    expect((await getBuildLog()).length).toBeGreaterThan(0);
    expect((await getCaseStudyPage("hootsuite"))?.title).toBeTruthy();
    expect(await getCaseStudySlugs()).toEqual(["hootsuite"]);
  });

  test("an unknown case study slug returns nothing", async () => {
    expect(await getCaseStudyPage("not-a-page")).toBeNull();
  });
});

describe("choosing the content source", () => {
  const sanityEnv = {
    NEXT_PUBLIC_SANITY_PROJECT_ID: "project",
    NEXT_PUBLIC_SANITY_DATASET: "production",
    SANITY_API_READ_TOKEN: "viewer",
  };

  test("with CONTENT_SOURCE=sanity, a missing project ID and dataset fail loudly", () => {
    expect(() => resolveSource(false, { CONTENT_SOURCE: "sanity" })).toThrow(
      /NEXT_PUBLIC_SANITY_PROJECT_ID and NEXT_PUBLIC_SANITY_DATASET/,
    );
  });

  test("published reads need no token, and drafts use the read token", () => {
    expect(resolveSource(false, sanityEnv)).toEqual({
      kind: "sanity",
      config: { projectId: "project", dataset: "production", draft: false },
    });
    expect(resolveSource(true, sanityEnv)).toEqual({
      kind: "sanity",
      config: {
        projectId: "project",
        dataset: "production",
        draft: true,
        token: "viewer",
      },
    });
  });

  test("CONTENT_SOURCE=fixtures uses fixtures even when Sanity is set up", () => {
    expect(resolveSource(false, { ...sanityEnv, CONTENT_SOURCE: "fixtures" })).toEqual({
      kind: "fixtures",
    });
  });

  test("draft mode without a read token fails loudly when Sanity is required", () => {
    const env = { ...sanityEnv, SANITY_API_READ_TOKEN: "", CONTENT_SOURCE: "sanity" };

    expect(() => resolveSource(true, env)).toThrow(/SANITY_API_READ_TOKEN/);
  });

  test("draft mode without a read token shows published content when Sanity isn't required", () => {
    const env = { ...sanityEnv, SANITY_API_READ_TOKEN: "" };

    expect(resolveSource(true, env)).toEqual({
      kind: "sanity",
      config: { projectId: "project", dataset: "production", draft: false },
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
