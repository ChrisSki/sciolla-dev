import { defineArrayMember, defineField, defineType } from "sanity";
import type {
  CaseStudyDiagram,
  CaseStudyIllustration,
  CodeLanguage,
  HeroSkill,
  PageHero,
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

const codeLanguages = [
  { title: "TSX", value: "tsx" },
  { title: "TypeScript", value: "typescript" },
  { title: "JSX", value: "jsx" },
  { title: "JavaScript", value: "javascript" },
  { title: "CSS", value: "css" },
  { title: "HTML", value: "html" },
  { title: "JSON", value: "json" },
  { title: "Shell", value: "sh" },
  { title: "Plain text", value: "text" },
] satisfies { title: string; value: CodeLanguage }[];

const skillLayers = [
  "components",
  "tokens",
  "content",
  "locale",
] as const satisfies readonly HeroSkill["layer"][];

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

export const heroSkill = defineType({
  name: "heroSkill",
  title: "Hero skill",
  type: "object",
  fields: [
    defineField({
      name: "phrase",
      type: "string",
      description: "The words in the headline that become its button.",
      validation: (rule) =>
        rule.required().custom((phrase, { document }) => {
          const headline = (document?.hero as Partial<PageHero> | undefined)?.headline;
          return !phrase || headline?.includes(phrase) || "The headline doesn’t have these words.";
        }),
    }),
    defineField({
      name: "layer",
      type: "string",
      description: "The X-ray layer it turns on. Use each layer once.",
      options: { list: [...skillLayers] },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "proof",
      type: "text",
      rows: 2,
      description: "Shown in place of the intro while the layer is on.",
      validation: (rule) => rule.required(),
    }),
  ],
  preview: { select: { title: "phrase", subtitle: "layer" } },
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
    defineField({
      name: "skills",
      type: "array",
      of: [{ type: "heroSkill" }],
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
      type: "array",
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Paragraph", value: "normal" },
            { title: "Subheading", value: "h3" },
          ],
          lists: [
            { title: "Bulleted", value: "bullet" },
            { title: "Numbered", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Bold", value: "strong" },
              { title: "Italic", value: "em" },
              { title: "Code", value: "code" },
            ],
            annotations: [
              defineArrayMember({
                name: "link",
                title: "Link",
                type: "object",
                fields: [
                  defineField({
                    name: "href",
                    title: "URL",
                    type: "url",
                    validation: (rule) =>
                      rule
                        .required()
                        .uri({ allowRelative: true, scheme: ["http", "https", "mailto"] }),
                  }),
                ],
              }),
            ],
          },
        }),
        defineArrayMember({
          type: "code",
          title: "Code block",
          options: { language: "tsx", languageAlternatives: codeLanguages },
        }),
      ],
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
