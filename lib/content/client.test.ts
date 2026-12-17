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
  vi.stubEnv("CONTENTFUL_SPACE_ID", "");
  vi.stubEnv("CONTENTFUL_ACCESS_TOKEN", "");
  vi.stubEnv("CONTENTFUL_PREVIEW_TOKEN", "");
  vi.stubEnv("CONTENT_SOURCE", "");
});

describe("without Contentful credentials", () => {
  test("the homepage reads the fixtures, with cards and roles in order", async () => {
    const page = await getHomePage();

    expect(page.hero.headline).toBe(
      "I build interfaces, and the systems behind them.",
    );
    expect(page.caseStudies.map((c) => c.order)).toEqual([1, 2, 3]);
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
  test("with CONTENT_SOURCE=contentful, missing credentials fail loudly", () => {
    const env = { CONTENT_SOURCE: "contentful" };

    expect(() => resolveSource(false, env)).toThrow(
      /CONTENTFUL_SPACE_ID and CONTENTFUL_ACCESS_TOKEN/,
    );
  });

  test("published reads use the delivery token and drafts use the preview token", () => {
    const env = {
      CONTENTFUL_SPACE_ID: "space",
      CONTENTFUL_ACCESS_TOKEN: "delivery",
      CONTENTFUL_PREVIEW_TOKEN: "preview",
    };

    expect(resolveSource(false, env)).toEqual({
      kind: "contentful",
      config: { space: "space", token: "delivery", preview: false },
    });
    expect(resolveSource(true, env)).toEqual({
      kind: "contentful",
      config: { space: "space", token: "preview", preview: true },
    });
  });

  test("CONTENT_SOURCE=fixtures uses fixtures even when credentials exist", () => {
    const env = {
      CONTENT_SOURCE: "fixtures",
      CONTENTFUL_SPACE_ID: "space",
      CONTENTFUL_ACCESS_TOKEN: "delivery",
    };

    expect(resolveSource(false, env)).toEqual({ kind: "fixtures" });
  });

  test("draft mode without a preview token fails loudly when Contentful is required", () => {
    const env = {
      CONTENT_SOURCE: "contentful",
      CONTENTFUL_SPACE_ID: "space",
      CONTENTFUL_ACCESS_TOKEN: "delivery",
    };

    expect(() => resolveSource(true, env)).toThrow(/CONTENTFUL_PREVIEW_TOKEN/);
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
