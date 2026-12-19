import { buildLogEntry, caseStudyPage, page, siteSettings } from "./documents";
import { caseStudy, caseStudySection, experience, pageHero, seo } from "./objects";

export const schemaTypes = [
  siteSettings,
  page,
  caseStudyPage,
  buildLogEntry,
  seo,
  pageHero,
  caseStudy,
  experience,
  caseStudySection,
];
