import { expect, test } from "vitest";
import fixturesJson from "@/lib/content/fixtures.json";
import { toBuildLogEntry, toCaseStudyPage, toPage, toSiteSettings } from "@/lib/content/sanity";
import type { ContentFixtures } from "@/lib/content/types";
import { seedDocuments } from "./seed";

const fixtures = fixturesJson as ContentFixtures;
const documents = seedDocuments(fixtures);

/** What the GROQ projections do: drop system fields and read slug.current. */
function project(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(project);
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (record._type === "slug") return record.current;
    return Object.fromEntries(
      Object.entries(record)
        .filter(([key]) => !key.startsWith("_"))
        .map(([key, field]) => [key, project(field)]),
    );
  }
  return value;
}

const ofType = (type: string) =>
  documents.filter((d) => d._type === type).map((d) => project(d) as Record<string, unknown>);

test("seeded content reads back from Sanity as the same content the fixtures show", () => {
  expect(ofType("siteSettings").map(toSiteSettings)).toEqual([fixtures.siteSettings]);
  expect(ofType("page").map(toPage)).toEqual(fixtures.pages);
  expect(ofType("caseStudyPage").map(toCaseStudyPage)).toEqual(fixtures.caseStudyPages);
  expect(ofType("buildLogEntry").map(toBuildLogEntry)).toEqual(fixtures.buildLog);
});

test("every document has a fixed, unique ID, so seeding twice can't duplicate content", () => {
  const ids = documents.map((d) => d._id);

  expect(ids).toContain("siteSettings");
  expect(ids).toContain("page-home");
  expect(ids).toContain("caseStudyPage-hootsuite");
  expect(new Set(ids).size).toBe(ids.length);
});

test("items in every array have unique keys, so editors can reorder them", () => {
  for (const document of documents) {
    for (const field of Object.values(document)) {
      if (!Array.isArray(field) || typeof field[0] !== "object") continue;
      const keys = field.map((item: { _key: string }) => item._key);
      expect(new Set(keys).size).toBe(keys.length);
      expect(keys.every(Boolean)).toBe(true);
    }
  }
});
