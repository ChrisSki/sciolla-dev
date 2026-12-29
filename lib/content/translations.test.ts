import { evaluate, parse } from "groq-js";
import { expect, test } from "vitest";
import { slugTakenQuery } from "@/sanity/schemaTypes/language";
import fixtures from "./fixtures.json";
import {
  buildLogQuery,
  caseStudyPageQuery,
  caseStudySlugsQuery,
  pageQuery,
  siteSettingsQuery,
  toBuildLogEntry,
  toCaseStudyPage,
  toPage,
  toSiteSettings,
} from "./sanity";

// Runs the site's real queries against a small dataset, as documents are
// stored in Sanity: English ones have no language, translations do.

const [home] = fixtures.pages;
const [study] = fixtures.caseStudyPages;
const slug = (current: string) => ({ _type: "slug", current });
const anchored = <T extends { anchor: string }>(items: T[]) =>
  items.map((item) => ({ ...item, anchor: slug(item.anchor) }));

const englishHome = {
  ...home,
  _id: "page-home",
  _type: "page",
  slug: slug("home"),
  caseStudies: anchored(home.caseStudies),
};
const englishStudy = {
  ...study,
  _id: "caseStudyPage-hootsuite",
  _type: "caseStudyPage",
  slug: slug("hootsuite"),
  sections: anchored(study.sections),
};
const entry = { _type: "buildLogEntry", madeWith: "Claude Code" };

// Translations come first: an unfiltered [0] would pick them up.
const dataset = [
  { ...englishHome, _id: "page-home-it", language: "it", labTitle: "Dietro le quinte" },
  { ...englishStudy, _id: "caseStudyPage-hootsuite-it", language: "it", title: "Il sito" },
  {
    ...fixtures.siteSettings,
    _id: "siteSettings-it",
    _type: "siteSettings",
    language: "it",
    navAbout: "Chi sono",
    footerHeadline: "Parliamone",
  },
  { ...entry, _id: "log-1-it", language: "it", date: "2026-12-16", title: "Inizio", body: "Uno" },
  englishHome,
  englishStudy,
  { ...fixtures.siteSettings, _id: "siteSettings", _type: "siteSettings" },
  { ...entry, _id: "log-1", date: "2026-12-16", title: "Start", body: "One" },
  { ...entry, _id: "log-2", date: "2026-12-18", title: "Launch", body: "Two" },
];

async function run(query: string, params: Record<string, unknown>, docs: unknown[] = dataset) {
  return (await evaluate(parse(query, { params }), { dataset: docs, params })).get();
}

const titles = async (language: string) =>
  (await run(buildLogQuery, { language })).map(toBuildLogEntry).map((e: { title: string }) => e.title);

test("English pages never show translated content", async () => {
  const language = "en";

  expect(toPage(await run(pageQuery, { slug: "home", language }))).toEqual(home);
  expect(toCaseStudyPage(await run(caseStudyPageQuery, { slug: "hootsuite", language }))).toEqual(
    study,
  );
  expect(toSiteSettings(await run(siteSettingsQuery, { language }))).toEqual(fixtures.siteSettings);
  expect(await titles(language)).toEqual(["Launch", "Start"]);
});

test("Italian pages show the Italian content", async () => {
  const language = "it";

  expect(toPage(await run(pageQuery, { slug: "home", language })).labTitle).toBe(
    "Dietro le quinte",
  );
  expect(
    toCaseStudyPage(await run(caseStudyPageQuery, { slug: "hootsuite", language })).title,
  ).toBe("Il sito");
  expect(toSiteSettings(await run(siteSettingsQuery, { language }))).toMatchObject({
    navAbout: "Chi sono",
    footerHeadline: "Parliamone",
  });
});

test("a build log entry with no translation stays in the list, in English", async () => {
  expect(await titles("it")).toEqual(["Launch", "Inizio"]);
});

test("a language with no translations shows the English content", async () => {
  const language = "de";

  expect(toPage(await run(pageQuery, { slug: "home", language }))).toEqual(home);
  expect(toSiteSettings(await run(siteSettingsQuery, { language }))).toEqual(fixtures.siteSettings);
  expect(await titles(language)).toEqual(["Launch", "Start"]);
});

test("a translated case study doesn't add a second page to the sitemap", async () => {
  expect(await run(caseStudySlugsQuery, {})).toEqual(["hootsuite"]);
});

test("Studio allows a translation to keep its slug, but not a second page in one language", async () => {
  const taken = (id: string, language: string) =>
    run(slugTakenQuery, { type: "caseStudyPage", slug: "hootsuite", id, language }, [
      ...dataset,
      { ...englishStudy, _id: "drafts.caseStudyPage-hootsuite" },
    ]);

  expect(await taken("caseStudyPage-hootsuite", "en")).toBe(false);
  expect(await taken("caseStudyPage-hootsuite-it", "it")).toBe(false);
  expect(await taken("caseStudyPage-hootsuite-de", "de")).toBe(false);
  expect(await taken("another-page", "en")).toBe(true);
});
