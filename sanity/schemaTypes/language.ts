import { defineField, getPublishedId, type SlugIsUniqueValidator } from "sanity";
import { apiVersion } from "../env";

/**
 * Which language a translated document is in. English documents leave it
 * unset, so Studio shows it only on translations. The site finds a build log
 * translation by its ID too, so it's read-only here.
 */
export const languageField = defineField({
  name: "language",
  type: "string",
  description: "Set on translations. English documents have none.",
  readOnly: true,
  hidden: ({ value }) => !value,
});

export const slugTakenQuery = `defined(*[
  _type == $type && slug.current == $slug
  && coalesce(language, "en") == $language
  && !sanity::versionOf($id)
][0]._id)`;

/** A translation keeps its English page's slug, so slugs are unique per language. */
export const isUniquePerLanguage: SlugIsUniqueValidator = async (slug, context) => {
  const { document } = context;
  if (!document) return true;
  const taken = await context.getClient({ apiVersion }).fetch<boolean>(slugTakenQuery, {
    type: document._type,
    slug,
    language: document.language ?? "en",
    id: getPublishedId(document._id),
  });
  return !taken;
};

/** "it · hootsuite" for a translation, "hootsuite" for the English document. */
export const withLanguage = (language: unknown, text: unknown) =>
  [language, text].filter(Boolean).join(" · ");
