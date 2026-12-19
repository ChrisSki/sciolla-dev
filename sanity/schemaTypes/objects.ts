import { defineField, defineType } from "sanity";
import type {
  CaseStudyDiagram,
  CaseStudyIllustration,
} from "@/lib/content/types";

const illustrations = [
  "components",
  "contentModel",
  "locales",
] as const satisfies readonly CaseStudyIllustration[];

const diagrams = [
  "system",
  "designSystem",
  "contentModel",
  "contentfulApps",
  "localization",
] as const satisfies readonly CaseStudyDiagram[];

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  fields: [
    defineField({
      name: "title",
      type: "string",
      validation: (rule) => rule.required().max(70),
    }),
    defineField({
      name: "description",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required().min(50).max(170),
    }),
  ],
});

export const pageHero = defineType({
  name: "pageHero",
  title: "Page hero",
  type: "object",
  fields: [
    defineField({
      name: "headline",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "intro",
      type: "text",
      rows: 3,
      validation: (rule) => rule.required(),
    }),
  ],
});

export const caseStudy = defineType({
  name: "caseStudy",
  title: "Case study card",
  type: "object",
  fields: [
    defineField({ name: "company", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "year", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "result", type: "text", rows: 2, validation: (rule) => rule.required() }),
    defineField({
      name: "illustration",
      type: "string",
      options: { list: [...illustrations] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "anchor",
      type: "slug",
      description: "The anchor of its section on the case study page.",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: "title", subtitle: "company" } },
});

export const experience = defineType({
  name: "experience",
  title: "Experience",
  type: "object",
  fields: [
    defineField({ name: "name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "role", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "years", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "body", type: "text", rows: 4, validation: (rule) => rule.required() }),
  ],
  preview: { select: { title: "name", subtitle: "role" } },
});

export const caseStudySection = defineType({
  name: "caseStudySection",
  title: "Case study section",
  type: "object",
  fields: [
    defineField({ name: "heading", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "anchor",
      type: "slug",
      options: { source: (_doc, { parent }) => (parent as { heading?: string }).heading ?? "" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "body",
      type: "text",
      rows: 10,
      description: "Separate paragraphs with a blank line.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "diagram",
      type: "string",
      options: { list: [...diagrams] },
    }),
    defineField({
      name: "result",
      type: "text",
      rows: 2,
      description: "Optional. One sentence from the CV, shown under the body.",
    }),
  ],
  preview: { select: { title: "heading" } },
});
