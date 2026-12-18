// Fills an empty Sanity dataset with lib/content/fixtures.json, published,
// in one transaction with fixed document IDs. Refuses to touch a dataset that
// already holds documents. Local only: it needs SANITY_API_WRITE_TOKEN.
//
// Run with `npm run cms:seed` (plain `node`, which runs TypeScript natively
// and loads .env.local).

import { readFileSync } from "node:fs";
import { createClient } from "@sanity/client";
import type { ContentFixtures } from "../lib/content/types";

type SeedDocument = { _id: string; _type: string } & Record<string, unknown>;

const slug = (current: string) => ({ _type: "slug", current });

/** A stable, readable array key, unique within its array. */
const keyOf = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Fixtures as Sanity documents. Optional fields that are null are left out. */
export function seedDocuments(fixtures: ContentFixtures): SeedDocument[] {
  const siteSettings = { _id: "siteSettings", _type: "siteSettings", ...fixtures.siteSettings };

  const pages = fixtures.pages.map((page) => ({
    _id: `page-${page.slug}`,
    _type: "page",
    slug: slug(page.slug),
    seo: { _type: "seo", ...page.seo },
    hero: { _type: "pageHero", ...page.hero },
    caseStudies: page.caseStudies.map((card) => ({
      _key: keyOf(card.anchor),
      _type: "caseStudy",
      ...card,
      anchor: slug(card.anchor),
    })),
    labIntro: page.labIntro,
    buildLogIntro: page.buildLogIntro,
    aboutIntro: page.aboutIntro,
    experience: page.experience.map((role) => ({
      _key: keyOf(role.name),
      _type: "experience",
      ...role,
    })),
  }));

  const caseStudyPages = fixtures.caseStudyPages.map((page) => ({
    _id: `caseStudyPage-${page.slug}`,
    _type: "caseStudyPage",
    slug: slug(page.slug),
    title: page.title,
    summary: page.summary,
    role: page.role,
    dates: page.dates,
    stack: page.stack,
    seo: { _type: "seo", ...page.seo },
    sections: page.sections.map(({ diagram, result, ...section }) => ({
      _key: keyOf(section.anchor),
      _type: "caseStudySection",
      ...section,
      anchor: slug(section.anchor),
      ...(diagram && { diagram }),
      ...(result && { result }),
    })),
  }));

  // Numbered in fixture order, which also breaks ties between same-day entries.
  const buildLog = fixtures.buildLog.map(({ date, ...entry }, index) => ({
    _id: `buildLogEntry-${index + 1}`,
    _type: "buildLogEntry",
    ...entry,
    ...(date && { date }),
  }));

  return [siteSettings, ...pages, ...caseStudyPages, ...buildLog];
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`cms:seed needs ${name} in .env.local`);
  return value;
}

async function main() {
  const client = createClient({
    projectId: requireEnv("NEXT_PUBLIC_SANITY_PROJECT_ID"),
    dataset: requireEnv("NEXT_PUBLIC_SANITY_DATASET"),
    token: requireEnv("SANITY_API_WRITE_TOKEN"),
    apiVersion: "2026-12-01", // Same as sanity/env.ts.
    useCdn: false,
    // Raw sees drafts too, so a dataset with only drafts counts as non-empty.
    perspective: "raw",
  });

  // System documents (IDs starting with "_.") exist in every dataset.
  const existing = await client.fetch<number>(`count(*[!(_id in path("_.**"))])`);
  if (existing > 0) {
    throw new Error(
      `The dataset holds ${existing} documents. cms:seed only fills an empty dataset.`,
    );
  }

  const fixturesFile = new URL("../lib/content/fixtures.json", import.meta.url);
  const fixtures = JSON.parse(readFileSync(fixturesFile, "utf8")) as ContentFixtures;
  const documents = seedDocuments(fixtures);

  // create() fails on an existing ID, so a race can't overwrite anything.
  const transaction = client.transaction();
  for (const document of documents) transaction.create(document);
  await transaction.commit({ visibility: "sync" });

  console.log(`cms:seed: published ${documents.length} documents.`);
}

if (import.meta.main) {
  main().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
