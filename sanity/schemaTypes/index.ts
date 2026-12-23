import { buildLogEntry, caseStudyPage, page, siteSettings } from "./documents";
import { caseStudy, caseStudySection, experience, heroSkill, pageHero, seo } from "./objects";

export const schemaTypes = [
  siteSettings,
  page,
  caseStudyPage,
  buildLogEntry,
  seo,
  pageHero,
  heroSkill,
  caseStudy,
  experience,
  caseStudySection,
];
