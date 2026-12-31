import { expect, test } from "vitest";
import { layOutLike, staleTexts, type Version } from "./translate-messages";

const version = (english: string, translation?: string): Version => ({
  english: { a: english },
  translation: translation === undefined ? {} : { a: translation },
});

test("an English edit makes its translation stale", () => {
  const now = version("Click one", "Premi");

  expect(staleTexts(now, [now, version("Press one", "Premi")])).toEqual([
    { id: "a", english: "Click one", previousEnglish: "Press one", currentTranslation: "Premi" },
  ]);
});

test("a translation updated with or after the English is not stale", () => {
  const now = version("Click one", "Clicca");

  expect(staleTexts(now, [now, version("Press one", "Premi")])).toEqual([]);
  expect(staleTexts(now, [now, version("Click one", "Premi"), version("Press one", "Premi")])).toEqual([]);
});

test("a missed edit stays stale through later commits, until it is translated", () => {
  const now = version("Click one", "Premi");

  expect(staleTexts(now, [now, now, now, version("Press one", "Premi")])).toHaveLength(1);
});

test("English that was changed and changed back is not stale", () => {
  const now = version("Press one", "Premi");

  expect(staleTexts(now, [now, version("Click one", "Premi"), version("Press one", "Premi")])).toEqual([]);
});

test("a string with no translation is stale", () => {
  expect(staleTexts(version("New"), [version("New")])).toEqual([{ id: "a", english: "New" }]);
});

test("translated files follow the English file's order and blank lines, and drop removed strings", () => {
  const english = '{\n  "b": "Say \\"hi\\"",\n\n  "a": "One"\n}\n';

  expect(layOutLike(english, { a: "Uno", b: 'Di "ciao"', gone: "Via" })).toBe(
    '{\n  "b": "Di \\"ciao\\"",\n\n  "a": "Uno"\n}\n',
  );
});
