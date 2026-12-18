// Plain content types, field for field with the Contentful model in SPEC.md.
// Components only ever see these, never Contentful SDK objects.

export type SiteSettings = {
  name: string;
  email: string;
  githubUrl: string;
  linkedinUrl: string;
  repoUrl: string;
  footerHeadline: string;
};

export type Seo = {
  title: string;
  description: string;
};

export type PageHero = {
  headline: string;
  intro: string;
};

export type CaseStudyIllustration = "components" | "contentModel" | "locales";

export type CaseStudy = {
  company: string;
  year: string;
  title: string;
  result: string;
  illustration: CaseStudyIllustration;
  order: number;
  anchor: string;
};

export type Experience = {
  name: string;
  role: string;
  years: string;
  body: string;
  order: number;
};

export type BuildLogMadeWith =
  | "Claude Code"
  | "Claude Code + hand edits"
  | "Hand written";

export type BuildLogEntry = {
  /** ISO date (YYYY-MM-DD), or null until Chris confirms it. Shown as [DATE]. */
  date: string | null;
  title: string;
  body: string;
  madeWith: BuildLogMadeWith;
};

export type Page = {
  slug: string;
  seo: Seo;
  hero: PageHero;
  caseStudies: CaseStudy[];
  labIntro: string;
  buildLogIntro: string;
  aboutIntro: string;
  experience: Experience[];
};

export type CaseStudyDiagram =
  | "system"
  | "designSystem"
  | "contentModel"
  | "contentfulApps"
  | "localization";

export type CaseStudySection = {
  heading: string;
  anchor: string;
  /** Paragraphs separated by blank lines. */
  body: string;
  diagram: CaseStudyDiagram | null;
  /** One-sentence outcome from the CV, shown under the body. */
  result: string | null;
};

export type CaseStudyPage = {
  slug: string;
  title: string;
  summary: string;
  role: string;
  dates: string;
  stack: string[];
  seo: Seo;
  sections: CaseStudySection[];
};

/** The shape of lib/content/fixtures.json. */
export type ContentFixtures = {
  siteSettings: SiteSettings;
  pages: Page[];
  caseStudyPages: CaseStudyPage[];
  buildLog: BuildLogEntry[];
};
