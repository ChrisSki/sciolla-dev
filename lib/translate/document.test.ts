import { expect, test } from "vitest";
import { schemaTypes } from "@/sanity/schemaTypes";
import {
  applyTranslations,
  changedTexts,
  checkHeroWording,
  TRANSLATED_FIELDS,
  type Doc,
} from "./document";

const span = (text: string, ...marks: string[]) => ({ _key: text, _type: "span", text, marks });
const block = (key: string, ...children: object[]) => ({
  _key: key,
  _type: "block",
  style: "normal",
  markDefs: [],
  children,
});
const study = (fields: object): Doc => ({ _id: "study", _type: "caseStudyPage", ...fields });
const ids = (...args: Parameters<typeof changedTexts>) => changedTexts(...args).map(({ id }) => id);

test("only text whose English changed is translated, with its old wording for reference", () => {
  const before = study({ title: "Site", summary: "Old", dates: "2024" });
  const after = study({ title: "Site", summary: "New", dates: "2024" });
  const italian = study({ title: "Sito", summary: "Vecchio", dates: "2024" });

  expect(changedTexts(before, after, italian)).toEqual([
    { id: "summary", english: "New", previousEnglish: "Old", currentTranslation: "Vecchio" },
  ]);
});

test("a document with no translation yet is translated in full", () => {
  expect(ids(null, study({ title: "Site", summary: "New" }), null)).toEqual(["title", "summary"]);
});

test("reordering sections translates nothing, and the translations move with them", () => {
  const a = { _key: "a", heading: "One" };
  const b = { _key: "b", heading: "Two" };
  const before = study({ sections: [a, b] });
  const after = study({ sections: [b, a] });
  const italian = study({
    sections: [
      { _key: "a", heading: "Uno" },
      { _key: "b", heading: "Due" },
    ],
  });

  expect(ids(before, after, italian)).toEqual([]);
  expect(applyTranslations(after, after, new Map(), [italian]).sections).toEqual([
    { _key: "b", heading: "Due" },
    { _key: "a", heading: "Uno" },
  ]);
});

test("dates, links and code come from English without being translated", () => {
  const code = (text: string) => ({ _key: "c", _type: "code", code: text, language: "tsx" });
  const before = study({ date: "2026-12-01", stack: ["React"], sections: [{ _key: "s", body: [code("a")] }] });
  const after = study({ date: "2026-12-02", stack: ["Astro"], sections: [{ _key: "s", body: [code("b")] }] });

  expect(ids(before, after, before)).toEqual([]);
  expect(applyTranslations(after, after, new Map(), [before])).toEqual(after);
});

test("formatting survives, inline code isn't translated, and word order can change", () => {
  const english = study({
    sections: [{ _key: "s", body: [block("b", span("Use "), span("$prop", "code"), span(" now", "strong"))] }],
  });
  const [text] = changedTexts(null, english);
  expect(text.english).toBe("<0>Use </0><1>$prop</1><2> now</2>");

  const result = applyTranslations(
    english,
    english,
    new Map([[text.id, "<2>Ora </2><0>usa </0><1>$prop tradotto</1>"]]),
    [],
  );

  expect(result.sections).toMatchObject([
    {
      body: [
        {
          children: [
            { text: "Ora ", marks: ["strong"] },
            { text: "usa ", marks: [] },
            { text: "$prop", marks: ["code"] },
          ],
        },
      ],
    },
  ]);
});

test("a change to the headline brings its button phrases along", () => {
  const hero = (headline: string, phrase: string) =>
    study({ hero: { headline, intro: "Hi", skills: [{ _key: "t", phrase, proof: "P" }] } });

  expect(
    ids(hero("I build tokens.", "tokens"), hero("I make tokens.", "tokens"), hero("Token.", "Token")),
  ).toEqual(["hero.headline", "hero.skills[t].phrase"]);
});

test("rejects a headline that lost one of its button phrases", () => {
  const wording = (phrase: string) =>
    checkHeroWording(
      new Map([
        ["hero.headline", "Creo componenti e token."],
        ["hero.skills[t].phrase", phrase],
      ]),
    );

  expect(wording("token").size).toBe(0);
  expect([...wording("gettoni").keys()]).toEqual(["hero.headline", "hero.skills[t].phrase"]);
});

test("English that changed again during a translation is left for the next run", () => {
  const source = study({ title: "Second", summary: "Same" });
  const latest = study({ title: "Third", summary: "Same" });
  const italian = study({ title: "Primo", summary: "Prima" });

  expect(
    applyTranslations(latest, source, new Map([["title", "Secondo"], ["summary", "Uguale"]]), [italian]),
  ).toMatchObject({ title: "Primo", summary: "Uguale" });
});

test("every text field in the schema is either translated or listed here as shared", () => {
  const SHARED = ["company", "diagram", "email", "githubUrl", "illustration", "language", "layer"]
    .concat(["linkedinUrl", "madeWith", "name", "repoUrl"]);
  const textFields = new Set<string>();
  const collect = (type: { name?: string; type?: string; fields?: unknown[]; of?: unknown[] }) => {
    if (type.name && (type.type === "string" || type.type === "text")) textFields.add(type.name);
    for (const child of [...(type.fields ?? []), ...(type.of ?? [])]) collect(child as typeof type);
  };
  for (const type of schemaTypes) collect(type as Parameters<typeof collect>[0]);

  const unlisted = [...textFields].filter((name) => !TRANSLATED_FIELDS.has(name));
  expect(unlisted.sort()).toEqual(SHARED.sort());
});
