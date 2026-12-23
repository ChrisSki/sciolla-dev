// Plain content types, field for field with the Sanity schema in SPEC.md.
// Components only ever see these, never Sanity documents or client types.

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

/** A skill named in the hero headline, and the X-ray layer that shows it. */
export type HeroSkill = {
  /** Its words, exactly as the headline has them. */
  phrase: string;
  layer: "components" | "tokens" | "content" | "locale";
  /** Shown in place of the intro while its layer is on. */
  proof: string;
};

export type PageHero = {
  headline: string;
  intro: string;
  skills: HeroSkill[];
};

export type CaseStudyIllustration = "components" | "contentModel" | "locales";

export type CaseStudy = {
  company: string;
  year: string;
  title: string;
  result: string;
  illustration: CaseStudyIllustration;
  anchor: string;
};

export type Experience = {
  name: string;
  role: string;
  years: string;
  body: string;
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
