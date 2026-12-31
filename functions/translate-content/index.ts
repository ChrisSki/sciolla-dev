import { createClient, type SanityClient } from "@sanity/client";
import { documentEventHandler } from "@sanity/functions";
import { askSanity } from "../../lib/translate/ask.ts";
import {
  applyTranslations,
  changedTexts,
  checkHeroWording,
  type Doc,
} from "../../lib/translate/document.ts";
import {
  TARGET_LOCALES,
  translateTexts,
  type Ask,
  type TargetLocale,
} from "../../lib/translate/translate.ts";

export interface Change {
  before: Doc | null;
  after: Doc;
}

/** Translates what changed in an English document into one language, and publishes it. */
export async function translateDocument(
  { before, after }: Change,
  locale: TargetLocale,
  client: SanityClient,
  ask: Ask,
  dryRun = false,
): Promise<void> {
  const id = `${after._id}-${locale}`;
  const draftId = `drafts.${id}`;

  const texts = changedTexts(before, after, await client.getDocument<Doc>(id));
  const { translations, failed } = await translateTexts(texts, locale, ask, checkHeroWording);

  // Read again: translating takes a while, and people can publish meanwhile.
  const [english, published, draft] = await client.getDocuments<Doc>([after._id, id, draftId]);
  if (!english) return;

  const build = (_id: string, current: (Doc | null)[]) => {
    const doc = applyTranslations(english, after, translations, current);
    for (const key of ["_rev", "_createdAt", "_updatedAt", "_system"]) delete doc[key];
    return { ...doc, _id, _type: english._type, language: locale };
  };
  const transaction = client.transaction().createOrReplace(build(id, [published]));
  // Without this, publishing an open draft would bring the old text back.
  if (draft) transaction.createOrReplace(build(draftId, [draft, published]));
  await transaction.commit({ dryRun });

  console.log(`${id}: translated ${[...translations.keys()].join(", ") || "nothing"}`);
  if (failed.size > 0) {
    throw new Error(
      `${id}: kept the old text for ${[...failed].map(([path, why]) => `${path} (${why})`).join("; ")}`,
    );
  }
}

export const handler = documentEventHandler<Change>(async ({ context, event }) => {
  const client = createClient({
    ...context.clientOptions,
    dataset: context.clientOptions.dataset ?? "production",
    apiVersion: "2026-10-01",
    useCdn: false,
    perspective: "raw",
  });
  const results = await Promise.allSettled(
    TARGET_LOCALES.map((locale) =>
      translateDocument(event.data, locale, client, askSanity(client), context.local),
    ),
  );
  const errors = results.flatMap((result) => (result.status === "rejected" ? [result.reason] : []));
  if (errors.length > 0) throw new AggregateError(errors, errors.map(String).join("\n"));
});
