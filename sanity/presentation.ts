import { defineDocuments, defineLocations } from "sanity/presentation";
import type { PresentationPluginOptions } from "sanity/presentation";
import { localePath, type Locale } from "@/lib/i18n";

const path = (doc: Record<string, unknown> | null, href: string) =>
  localePath((doc?.language as Locale | undefined) ?? "en", href);

/** Which document a previewed URL edits, and where each document shows up. */
export const resolve: PresentationPluginOptions["resolve"] = {
  mainDocuments: defineDocuments([
    { route: "/", filter: `_type == "page" && slug.current == "home" && !defined(language)` },
    {
      route: "/work/:slug",
      resolve: ({ params }) => ({
        filter: `_type == "caseStudyPage" && slug.current == $slug && !defined(language)`,
        params: { slug: params.slug },
      }),
    },
    {
      route: "/:lang",
      resolve: ({ params }) => ({
        filter: `_type == "page" && slug.current == "home" && language == $lang`,
        params: { lang: params.lang },
      }),
    },
    {
      route: "/:lang/work/:slug",
      resolve: ({ params }) => ({
        filter: `_type == "caseStudyPage" && slug.current == $slug && language == $lang`,
        params: { lang: params.lang, slug: params.slug },
      }),
    },
  ]),
  locations: {
    page: defineLocations({
      select: { slug: "slug.current", language: "language" },
      resolve: (doc) =>
        doc?.slug === "home" ? { locations: [{ title: "Homepage", href: path(doc, "/") }] } : null,
    }),
    caseStudyPage: defineLocations({
      select: { title: "title", slug: "slug.current", language: "language" },
      resolve: (doc) =>
        doc?.slug
          ? { locations: [{ title: doc.title ?? doc.slug, href: path(doc, `/work/${doc.slug}`) }] }
          : null,
    }),
    buildLogEntry: defineLocations({
      select: { language: "language" },
      resolve: (doc) => ({
        locations: [{ title: "Homepage build log", href: path(doc, "/#build-log") }],
      }),
    }),
    siteSettings: defineLocations({
      select: { language: "language" },
      resolve: (doc) => ({
        message: "Used on every page: the name in the nav and the footer.",
        locations: [{ title: "Homepage", href: path(doc, "/") }],
      }),
    }),
  },
};
