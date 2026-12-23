import { expect, test } from "vitest";
import fixtures from "./fixtures.json";
import { toBuildLogEntry, toCaseStudyPage, toPage, toSiteSettings } from "./sanity";

// Sanity leaves null and missing fields out of query results. These samples
// are shaped like the projections' responses, with optional fields left out.

test("a projected home page maps to the same content as the fixtures", () => {
  expect(toPage(structuredClone(fixtures.pages[0]))).toEqual(fixtures.pages[0]);
  expect(toSiteSettings(structuredClone(fixtures.siteSettings))).toEqual(
    fixtures.siteSettings,
  );
});

test("a hero without skills maps to an empty list, so the headline is plain text", () => {
  const page = structuredClone(fixtures.pages[0]);
  const { headline, intro } = page.hero;

  expect(toPage({ ...page, hero: { headline, intro } }).hero.skills).toEqual([]);
});

test("a case study section without a diagram or result gets explicit nulls", () => {
  const [page] = fixtures.caseStudyPages;
  const { body } = page.sections[0];
  const response = {
    ...page,
    sections: [{ heading: "Intro", anchor: "intro", body }],
  };

  expect(toCaseStudyPage(response).sections).toEqual([
    { heading: "Intro", anchor: "intro", body, diagram: null, result: null },
  ]);
});

test("an undated build log entry maps to a null date, so the site shows [DATE]", () => {
  const entry = toBuildLogEntry({
    title: "Spec and plan",
    body: "Wrote the spec.",
    madeWith: "Claude Code",
  });

  expect(entry.date).toBeNull();
});

test("a document missing a required field fails with the field's name", () => {
  const response: Record<string, unknown> = { ...fixtures.siteSettings };
  delete response.footerHeadline;

  expect(() => toSiteSettings(response)).toThrow(/footerHeadline/);
});
