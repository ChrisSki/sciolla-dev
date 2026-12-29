import { defineArrayMember, defineField, defineType } from "sanity";
import type { BuildLogMadeWith } from "@/lib/content/types";
import { isUniquePerLanguage, languageField, withLanguage } from "./language";

const madeWith = [
  "Claude Code",
  "Claude Code + hand edits",
  "Hand written",
] as const satisfies readonly BuildLogMadeWith[];

/** One per site, plus its translations. Studio's structure opens it as a single document. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    languageField,
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "email", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "githubUrl", title: "GitHub URL", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "linkedinUrl", title: "LinkedIn URL", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "repoUrl", title: "Repo URL", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "navWork", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "navLab", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "navBuildLog", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "navAbout", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "navContact", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "footerHeadline", type: "string", validation: (rule) => rule.required() }),
  ],
  preview: {
    select: { language: "language" },
    prepare: ({ language }) => ({ title: "Site settings", subtitle: language }),
  },
});

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  fields: [
    languageField,
    defineField({
      name: "slug",
      type: "slug",
      options: { isUnique: isUniquePerLanguage },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "seo", title: "SEO", type: "seo", validation: (rule) => rule.required() }),
    defineField({ name: "hero", type: "pageHero", validation: (rule) => rule.required() }),
    defineField({ name: "workTitle", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "caseStudies",
      type: "array",
      of: [defineArrayMember({ type: "caseStudy" })],
    }),
    defineField({ name: "labTitle", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "labIntro", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: "buildLogTitle", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "buildLogIntro", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: "aboutTitle", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "aboutIntro", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({
      name: "experience",
      type: "array",
      of: [defineArrayMember({ type: "experience" })],
    }),
  ],
  preview: {
    select: { title: "seo.title", detail: "slug.current", language: "language" },
    prepare: ({ title, detail, language }) => ({
      title,
      subtitle: withLanguage(language, detail),
    }),
  },
});

export const caseStudyPage = defineType({
  name: "caseStudyPage",
  title: "Case study page",
  type: "document",
  fields: [
    languageField,
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title", isUnique: isUniquePerLanguage },
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "summary", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: "role", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "dates", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "stack",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "seo", title: "SEO", type: "seo", validation: (rule) => rule.required() }),
    defineField({
      name: "sections",
      type: "array",
      of: [defineArrayMember({ type: "caseStudySection" })],
    }),
  ],
  preview: {
    select: { title: "title", detail: "slug.current", language: "language" },
    prepare: ({ title, detail, language }) => ({
      title,
      subtitle: withLanguage(language, detail),
    }),
  },
});

export const buildLogEntry = defineType({
  name: "buildLogEntry",
  title: "Build log entry",
  type: "document",
  fields: [
    languageField,
    defineField({
      name: "date",
      type: "date",
      description: "Optional. The site shows [DATE] until it's set.",
    }),
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "body", type: "text", rows: 4, validation: (rule) => rule.required() }),
    defineField({
      name: "madeWith",
      type: "string",
      options: { list: [...madeWith] },
      validation: (rule) => rule.required(),
    }),
  ],
  orderings: [
    { title: "Date, newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] },
  ],
  preview: {
    select: { title: "title", detail: "date", language: "language" },
    prepare: ({ title, detail, language }) => ({
      title,
      subtitle: withLanguage(language, detail),
    }),
  },
});
