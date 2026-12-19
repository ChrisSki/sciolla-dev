import { defineDocuments, defineLocations } from "sanity/presentation";
import type { PresentationPluginOptions } from "sanity/presentation";

/** Which document a previewed URL edits, and where each document shows up. */
export const resolve: PresentationPluginOptions["resolve"] = {
  mainDocuments: defineDocuments([
    { route: "/", filter: `_type == "page" && slug.current == "home"` },
    {
      route: "/work/:slug",
      resolve: ({ params }) => ({
        filter: `_type == "caseStudyPage" && slug.current == $slug`,
        params: { slug: params.slug },
      }),
    },
  ]),
  locations: {
    page: defineLocations({
      select: { slug: "slug.current" },
      resolve: (doc) =>
        doc?.slug === "home" ? { locations: [{ title: "Homepage", href: "/" }] } : null,
    }),
    caseStudyPage: defineLocations({
      select: { title: "title", slug: "slug.current" },
      resolve: (doc) =>
        doc?.slug
          ? { locations: [{ title: doc.title ?? doc.slug, href: `/work/${doc.slug}` }] }
          : null,
    }),
    buildLogEntry: defineLocations({
      locations: [{ title: "Homepage build log", href: "/#build-log" }],
    }),
    siteSettings: defineLocations({
      message: "Used on every page: the name in the nav and the footer.",
      locations: [{ title: "Homepage", href: "/" }],
    }),
  },
};
