import { defineArrayMember, defineField, defineType } from "sanity";
import type { BuildLogMadeWith } from "@/lib/content/types";

const madeWith = [
  "Claude Code",
  "Claude Code + hand edits",
  "Hand written",
] as const satisfies readonly BuildLogMadeWith[];

/** One per site. Studio's structure opens it as a single document. */
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "email", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "githubUrl", title: "GitHub URL", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "linkedinUrl", title: "LinkedIn URL", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "repoUrl", title: "Repo URL", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "footerHeadline", type: "string", validation: (rule) => rule.required() }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  fields: [
    defineField({ name: "slug", type: "slug", validation: (rule) => rule.required() }),
    defineField({ name: "seo", title: "SEO", type: "seo", validation: (rule) => rule.required() }),
    defineField({ name: "hero", type: "pageHero", validation: (rule) => rule.required() }),
    defineField({
      name: "caseStudies",
      type: "array",
      of: [defineArrayMember({ type: "caseStudy" })],
    }),
    defineField({ name: "labIntro", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: "buildLogIntro", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({ name: "aboutIntro", type: "text", rows: 3, validation: (rule) => rule.required() }),
    defineField({
      name: "experience",
      type: "array",
      of: [defineArrayMember({ type: "experience" })],
    }),
  ],
  preview: { select: { title: "seo.title", subtitle: "slug.current" } },
});

export const caseStudyPage = defineType({
  name: "caseStudyPage",
  title: "Case study page",
  type: "document",
  fields: [
    defineField({
      name: "slug",
      type: "slug",
      options: { source: "title" },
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
  preview: { select: { title: "title", subtitle: "slug.current" } },
});

export const buildLogEntry = defineType({
  name: "buildLogEntry",
  title: "Build log entry",
  type: "document",
  fields: [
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
  preview: { select: { title: "title", subtitle: "date" } },
});
