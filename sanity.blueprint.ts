import { defineBlueprint, defineDocumentFunction } from "@sanity/blueprints";

// Sanity's cloud functions. Deploy with `npm run deploy:functions`. See docs/translation.md.
export default defineBlueprint({
  resources: [
    defineDocumentFunction({
      name: "translate-content",
      event: {
        on: ["create", "update"],
        // Translations have a language, so publishing one doesn't start another run.
        filter:
          '_type in ["page", "caseStudyPage", "siteSettings", "buildLogEntry"] && !defined(language)',
        projection: '{"before": before(), "after": after()}',
        resource: { type: "dataset", id: "7j111u8o.production" },
      },
      timeout: 300,
    }),
  ],
});
