import { createClient, defineQuery } from "next-sanity";
import { apiVersion } from "@/sanity/env";
import { live, PUBLISHED, type FetchOptions } from "./live";
import type {
  BuildLogEntry,
  CaseStudyIllustration,
  CaseStudyPage,
  CaseStudySection,
  HeroSkill,
  Page,
  RichText,
  SiteSettings,
} from "./types";

// Projections return the shapes in ./types. Sanity leaves out fields that are
// null or missing, so the mappers below fill in nulls and check the rest.

const siteSettingsQuery = defineQuery(
  `*[_type == "siteSettings" && _id == "siteSettings"][0]{
    name, email, githubUrl, linkedinUrl, repoUrl, footerHeadline
  }`,
);

const pageQuery = defineQuery(
  `*[_type == "page" && slug.current == $slug][0]{
    "slug": slug.current,
    seo{ title, description },
    hero{
      headline, intro,
      "skills": coalesce(skills[]{ phrase, layer, proof }, [])
    },
    "caseStudies": coalesce(caseStudies[]{
      company, year, title, result, illustration, "anchor": anchor.current
    }, []),
    labIntro, buildLogIntro, aboutIntro,
    "experience": coalesce(experience[]{ name, role, years, body }, [])
  }`,
);

// Newest first. Document IDs break ties between entries on the same date.
const buildLogQuery = defineQuery(
  `*[_type == "buildLogEntry"] | order(date desc, _id asc){
    date, title, body, madeWith
  }`,
);

const caseStudyPageQuery = defineQuery(
  `*[_type == "caseStudyPage" && slug.current == $slug][0]{
    "slug": slug.current,
    title, summary, role, dates,
    "stack": coalesce(stack, []),
    seo{ title, description },
    "sections": coalesce(sections[]{
      heading, "anchor": anchor.current, body, diagram, result
    }, [])
  }`,
);

const caseStudySlugsQuery = defineQuery(
  `*[_type == "caseStudyPage" && defined(slug.current)].slug.current`,
);

type Raw = Record<string, unknown>;

function text(raw: Raw, key: string, where: string): string {
  const value = raw[key];
  if (typeof value !== "string") {
    throw new Error(`Sanity: ${where} is missing "${key}"`);
  }
  return value;
}

const optionalText = (raw: Raw, key: string): string | null =>
  typeof raw[key] === "string" ? raw[key] : null;

function list(raw: Raw, key: string): Raw[] {
  const value = raw[key];
  return Array.isArray(value) ? value : [];
}

function richText(raw: Raw, key: string, where: string): RichText {
  const value = raw[key];
  if (!Array.isArray(value)) throw new Error(`Sanity: ${where} is missing "${key}"`);
  return value;
}

/** Checks a projected document and gives optional fields an explicit null. */
export function toSiteSettings(raw: Raw): SiteSettings {
  const w = "siteSettings";
  return {
    name: text(raw, "name", w),
    email: text(raw, "email", w),
    githubUrl: text(raw, "githubUrl", w),
    linkedinUrl: text(raw, "linkedinUrl", w),
    repoUrl: text(raw, "repoUrl", w),
    footerHeadline: text(raw, "footerHeadline", w),
  };
}

const toSeo = (raw: Raw, w: string) => ({
  title: text(raw, "title", `${w} seo`),
  description: text(raw, "description", `${w} seo`),
});

export function toPage(raw: Raw): Page {
  const w = `page "${String(raw.slug)}"`;
  const hero = (raw.hero ?? {}) as Raw;
  return {
    slug: text(raw, "slug", w),
    seo: toSeo((raw.seo ?? {}) as Raw, w),
    hero: {
      headline: text(hero, "headline", `${w} hero`),
      intro: text(hero, "intro", `${w} hero`),
      skills: list(hero, "skills").map((s) => ({
        phrase: text(s, "phrase", `${w} hero skill`),
        layer: text(s, "layer", `${w} hero skill`) as HeroSkill["layer"],
        proof: text(s, "proof", `${w} hero skill`),
      })),
    },
    caseStudies: list(raw, "caseStudies").map((c) => ({
      company: text(c, "company", `${w} case study`),
      year: text(c, "year", `${w} case study`),
      title: text(c, "title", `${w} case study`),
      result: text(c, "result", `${w} case study`),
      illustration: text(c, "illustration", `${w} case study`) as CaseStudyIllustration,
      anchor: text(c, "anchor", `${w} case study`),
    })),
    labIntro: text(raw, "labIntro", w),
    buildLogIntro: text(raw, "buildLogIntro", w),
    aboutIntro: text(raw, "aboutIntro", w),
    experience: list(raw, "experience").map((e) => ({
      name: text(e, "name", `${w} experience`),
      role: text(e, "role", `${w} experience`),
      years: text(e, "years", `${w} experience`),
      body: text(e, "body", `${w} experience`),
    })),
  };
}

export function toBuildLogEntry(raw: Raw): BuildLogEntry {
  const w = "buildLogEntry";
  return {
    date: optionalText(raw, "date"),
    title: text(raw, "title", w),
    body: text(raw, "body", w),
    madeWith: text(raw, "madeWith", w) as BuildLogEntry["madeWith"],
  };
}

export function toCaseStudyPage(raw: Raw): CaseStudyPage {
  const w = `caseStudyPage "${String(raw.slug)}"`;
  return {
    slug: text(raw, "slug", w),
    title: text(raw, "title", w),
    summary: text(raw, "summary", w),
    role: text(raw, "role", w),
    dates: text(raw, "dates", w),
    stack: (Array.isArray(raw.stack) ? raw.stack : []).filter(
      (s): s is string => typeof s === "string",
    ),
    seo: toSeo((raw.seo ?? {}) as Raw, w),
    sections: list(raw, "sections").map((s) => ({
      heading: text(s, "heading", `${w} section`),
      anchor: text(s, "anchor", `${w} section`),
      body: richText(s, "body", `${w} section`),
      diagram: optionalText(s, "diagram") as CaseStudySection["diagram"],
      result: optionalText(s, "result"),
    })),
  };
}

/**
 * The client Studio's Presentation tool is checked against when it opens a
 * preview: the Viewer token reads the preview secret. Null without Sanity.
 */
export function previewClient(env: Record<string, string | undefined> = process.env) {
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = env.NEXT_PUBLIC_SANITY_DATASET;
  const token = env.SANITY_API_READ_TOKEN;
  if (!projectId || !dataset || !token) return null;
  return createClient({ projectId, dataset, apiVersion, useCdn: false, token });
}

/** Runs a query through Sanity Live's sanityFetch. Call it inside 'use cache'. */
async function fetchQuery<T>(query: string, fetch: FetchOptions, params?: Record<string, string>) {
  if (!live) throw new Error("Sanity: no project ID or dataset");
  const { data } = await live.sanityFetch({ query, params, ...fetch });
  return data as T;
}

export async function getSiteSettings(fetch: FetchOptions) {
  const raw = await fetchQuery<Raw | null>(siteSettingsQuery, fetch);
  if (!raw) throw new Error("Sanity: no siteSettings document");
  return toSiteSettings(raw);
}

export async function getPage(fetch: FetchOptions, slug: string) {
  const raw = await fetchQuery<Raw | null>(pageQuery, fetch, { slug });
  return raw ? toPage(raw) : null;
}

export async function getBuildLog(fetch: FetchOptions) {
  const raw = await fetchQuery<Raw[]>(buildLogQuery, fetch);
  return raw.map(toBuildLogEntry);
}

export async function getCaseStudyPage(fetch: FetchOptions, slug: string) {
  const raw = await fetchQuery<Raw | null>(caseStudyPageQuery, fetch, { slug });
  return raw ? toCaseStudyPage(raw) : null;
}

export async function getCaseStudySlugs() {
  return fetchQuery<string[]>(caseStudySlugsQuery, PUBLISHED);
}
