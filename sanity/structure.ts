import type { StructureResolver } from "sanity/structure";
import { apiVersion } from "./env";

/** Site settings is a singleton: one fixed document, opened directly. Its translations are in Translations. */
export const SINGLETON_TYPES = new Set(["siteSettings"]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
      S.divider(),
      ...S.documentTypeListItems()
        .filter((item) => !SINGLETON_TYPES.has(item.getId() ?? ""))
        .map((item) => {
          const type = item.getId() ?? "";
          return item.child(
            S.documentTypeList(type)
              .apiVersion(apiVersion)
              .filter("_type == $type && !defined(language)")
              .params({ type }),
          );
        }),
      S.divider(),
      S.listItem()
        .title("Translations")
        .id("translations")
        .child(
          S.documentList()
            .title("Translations")
            .id("translations")
            .apiVersion(apiVersion)
            .filter("defined(language)")
            .defaultOrdering([
              { field: "language", direction: "asc" },
              { field: "_type", direction: "asc" },
            ])
            .initialValueTemplates([]),
        ),
    ]);
