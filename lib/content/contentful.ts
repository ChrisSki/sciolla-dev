import { createClient } from "contentful";
import type {
  BuildLogEntry,
  CaseStudy,
  CaseStudyPage,
  CaseStudySection,
  Experience,
  Page,
  PageHero,
  Seo,
  SiteSettings,
} from "./types";

export type ContentfulConfig = {
  space: string;
  token: string;
  preview: boolean;
};

type Fields = Record<string, unknown>;
type Query = Record<string, string | number>;

async function getEntries(config: ContentfulConfig, query: Query) {
  const client = createClient({
    space: config.space,
    accessToken: config.token,
    host: config.preview ? "preview.contentful.com" : "cdn.contentful.com",
  });
  // The model is checked field by field in the mappers below, so the SDK's
  // generic entry types add nothing here.
  const response = await client.withoutUnresolvableLinks.getEntries(
    query as Parameters<typeof client.getEntries>[0],
  );
  return response.items.map((item) => item.fields as Fields);
}

function fieldsOf(link: unknown): Fields {
  return (link as { fields: Fields }).fields;
}

function text(fields: Fields, key: string): string {
  const value = fields[key];
  if (typeof value !== "string") {
    throw new Error(`Contentful: expected text field "${key}"`);
  }
  return value;
}

function optionalText(fields: Fields, key: string): string | null {
  const value = fields[key];
  return typeof value === "string" ? value : null;
}

function strings(fields: Fields, key: string): string[] {
  const value = fields[key];
  if (!Array.isArray(value) || !value.every((v) => typeof v === "string")) {
    throw new Error(`Contentful: expected list of strings "${key}"`);
  }
  return value;
}

function num(fields: Fields, key: string): number {
  const value = fields[key];
  if (typeof value !== "number") {
    throw new Error(`Contentful: expected number field "${key}"`);
  }
  return value;
}

function links(fields: Fields, key: string): Fields[] {
  const value = fields[key];
  return Array.isArray(value) ? value.map(fieldsOf) : [];
}

const toSeo = (f: Fields): Seo => ({
  title: text(f, "title"),
  description: text(f, "description"),
});

const toHero = (f: Fields): PageHero => ({
  headline: text(f, "headline"),
  intro: text(f, "intro"),
});

const toCaseStudy = (f: Fields): CaseStudy => ({
  company: text(f, "company"),
  year: text(f, "year"),
  title: text(f, "title"),
  result: text(f, "result"),
  illustration: text(f, "illustration") as CaseStudy["illustration"],
  order: num(f, "order"),
  anchor: text(f, "anchor"),
});

const toExperience = (f: Fields): Experience => ({
  name: text(f, "name"),
  role: text(f, "role"),
  years: text(f, "years"),
  body: text(f, "body"),
  order: num(f, "order"),
});

const toSection = (f: Fields): CaseStudySection => ({
  heading: text(f, "heading"),
  anchor: text(f, "anchor"),
  body: text(f, "body"),
  diagram: optionalText(f, "diagram") as CaseStudySection["diagram"],
  result: optionalText(f, "result"),
});

export async function getSiteSettings(
  config: ContentfulConfig,
): Promise<SiteSettings> {
  const [f] = await getEntries(config, { content_type: "siteSettings", limit: 1 });
  if (!f) throw new Error("Contentful: no siteSettings entry");
  return {
    name: text(f, "name"),
    email: text(f, "email"),
    githubUrl: text(f, "githubUrl"),
    linkedinUrl: text(f, "linkedinUrl"),
    repoUrl: text(f, "repoUrl"),
    footerHeadline: text(f, "footerHeadline"),
  };
}

export async function getPage(
  config: ContentfulConfig,
  slug: string,
): Promise<Page | null> {
  const [f] = await getEntries(config, {
    content_type: "page",
    "fields.slug": slug,
    include: 2,
    limit: 1,
  });
  if (!f) return null;
  return {
    slug: text(f, "slug"),
    seo: toSeo(fieldsOf(f.seo)),
    hero: toHero(fieldsOf(f.hero)),
    caseStudies: links(f, "caseStudies").map(toCaseStudy),
    labIntro: text(f, "labIntro"),
    buildLogIntro: text(f, "buildLogIntro"),
    aboutIntro: text(f, "aboutIntro"),
    experience: links(f, "experience").map(toExperience),
  };
}

export async function getBuildLog(
  config: ContentfulConfig,
): Promise<BuildLogEntry[]> {
  const items = await getEntries(config, {
    content_type: "buildLogEntry",
    order: "-fields.date",
  });
  return items.map((f) => ({
    date: optionalText(f, "date"),
    title: text(f, "title"),
    body: text(f, "body"),
    madeWith: text(f, "madeWith") as BuildLogEntry["madeWith"],
  }));
}

export async function getCaseStudyPage(
  config: ContentfulConfig,
  slug: string,
): Promise<CaseStudyPage | null> {
  const [f] = await getEntries(config, {
    content_type: "caseStudyPage",
    "fields.slug": slug,
    include: 2,
    limit: 1,
  });
  if (!f) return null;
  return {
    slug: text(f, "slug"),
    title: text(f, "title"),
    summary: text(f, "summary"),
    role: text(f, "role"),
    dates: text(f, "dates"),
    stack: strings(f, "stack"),
    seo: toSeo(fieldsOf(f.seo)),
    sections: links(f, "sections").map(toSection),
  };
}

export async function getCaseStudySlugs(
  config: ContentfulConfig,
): Promise<string[]> {
  const items = await getEntries(config, {
    content_type: "caseStudyPage",
    select: "fields.slug",
  });
  return items.map((f) => text(f, "slug"));
}
