import type { SanityClient } from "@sanity/client";
import { expect, test } from "vitest";
import type { Doc } from "../../lib/translate/document";
import type { Ask } from "../../lib/translate/translate";
import { translateDocument } from "./index";

const entry = (_id: string, fields: object): Doc => ({ _id, _type: "buildLogEntry", ...fields });

/** An in-memory dataset with the client methods the function uses. */
function dataset(...docs: Doc[]) {
  const store = new Map(docs.map((doc) => [doc._id, doc]));
  const get = async (id: string) => store.get(id) ?? null;
  const client = {
    getDocument: get,
    getDocuments: (ids: string[]) => Promise.all(ids.map(get)),
    transaction: () => {
      const writes: Doc[] = [];
      const transaction = {
        createOrReplace: (doc: Doc) => (writes.push(doc), transaction),
        commit: async ({ dryRun }: { dryRun: boolean }) => {
          if (!dryRun) for (const doc of writes) store.set(doc._id, doc);
        },
      };
      return transaction;
    },
  } as unknown as SanityClient;
  return { store, client };
}

const reply =
  (translations: Record<string, string>): Ask =>
  async () => ({ translations });

const before = entry("log-1", { title: "Start", body: "One", date: "2026-12-16" });
const after = entry("log-1", { title: "Start", body: "Two", date: "2026-12-17" });
const italian = entry("log-1-it", { language: "it", title: "Inizio", body: "Uno", date: "2026-12-16" });

test("publishing an English edit updates the published translation, and keeps the rest of it", async () => {
  const { store, client } = dataset(after, italian);

  await translateDocument({ before, after }, "it", client, reply({ body: "Due" }));

  expect(store.get("log-1-it")).toEqual(
    entry("log-1-it", { language: "it", title: "Inizio", body: "Due", date: "2026-12-17" }),
  );
});

test("a new document gets a translation of its own", async () => {
  const { store, client } = dataset(after);

  await translateDocument({ before: null, after }, "de", client, reply({ title: "Beginn", body: "Zwei" }));

  expect(store.get("log-1-de")).toMatchObject({ language: "de", title: "Beginn", body: "Zwei" });
});

test("an open draft gets the new text and keeps its own edits, unpublished", async () => {
  const draft = { ...italian, _id: "drafts.log-1-it", title: "L’inizio" };
  const { store, client } = dataset(after, italian, draft);

  await translateDocument({ before, after }, "it", client, reply({ body: "Due" }));

  expect(store.get("log-1-it")).toMatchObject({ title: "Inizio", body: "Due" });
  expect(store.get("drafts.log-1-it")).toMatchObject({ title: "L’inizio", body: "Due" });
});

test("a failed translation keeps the old text, and fails the run so the log shows it", async () => {
  const { store, client } = dataset(after, italian);

  await expect(translateDocument({ before, after }, "it", client, reply({}))).rejects.toThrow("body");
  expect(store.get("log-1-it")).toMatchObject({ body: "Uno", date: "2026-12-17" });
});

test("does nothing if the English document is gone by the time it's translated", async () => {
  const { store, client } = dataset(italian);

  await translateDocument({ before, after }, "it", client, reply({ body: "Due" }));

  expect([...store.values()]).toEqual([italian]);
});
