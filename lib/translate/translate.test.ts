import { expect, test } from "vitest";
import { translateTexts, type Ask } from "./translate";

/** Replies with each answer in turn, and records the texts it was sent. */
function fakeAsk(...answers: Record<string, unknown>[]) {
  const sent: unknown[][] = [];
  const ask: Ask = async (_instruction, texts) => {
    sent.push(texts);
    return { translations: answers[sent.length - 1] ?? {} };
  };
  return { ask, sent };
}

test("returns the translations", async () => {
  const { ask } = fakeAsk({ a: "Ciao {name}" });

  const result = await translateTexts([{ id: "a", english: "Hello {name}" }], "it", ask);

  expect(result.translations.get("a")).toBe("Ciao {name}");
  expect(result.failed.size).toBe(0);
});

test("spends no AI credit when there is nothing to translate", async () => {
  const { ask, sent } = fakeAsk();

  await translateTexts([], "it", ask);

  expect(sent).toEqual([]);
});

test("asks again, with the reason, for only the translation that lost a placeholder", async () => {
  const { ask, sent } = fakeAsk({ a: "Ciao", b: "Fine" }, { a: "Ciao {name}" });

  const result = await translateTexts(
    [
      { id: "a", english: "Hello {name}" },
      { id: "b", english: "End" },
    ],
    "it",
    ask,
  );

  expect(sent[1]).toEqual([
    { id: "a", english: "Hello {name}", problem: expect.stringContaining("placeholders") },
  ]);
  expect(Object.fromEntries(result.translations)).toEqual({ a: "Ciao {name}", b: "Fine" });
});

test("reports a text that is still too long, and leaves it out", async () => {
  const { ask, sent } = fakeAsk({ a: "Troppo lungo" }, { a: "Troppo lungo" });

  const result = await translateTexts([{ id: "a", english: "Long", maxLength: 5 }], "it", ask);

  expect(sent).toHaveLength(2);
  expect(result.translations.size).toBe(0);
  expect(result.failed.get("a")).toContain("limit is 5");
});

test("treats a reply it can't read as missing translations", async () => {
  const result = await translateTexts([{ id: "a", english: "Hello" }], "de", async () => "Hallo");

  expect(result.failed.has("a")).toBe(true);
});
