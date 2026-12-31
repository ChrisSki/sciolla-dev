// Updates the Italian and German UI strings whose English has changed since
// they were translated. .github/workflows/translate-messages.yml runs it.
//
// It compares today's files with every earlier version on this branch, so it
// catches up on its own after a failed run. Needs SANITY_TRANSLATION.
//
// Run with plain `node`: Node 22.18+ runs TypeScript files natively.

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createClient } from "@sanity/client";
import { askSanity } from "../lib/translate/ask.ts";
import { TARGET_LOCALES, translateTexts, type Text } from "../lib/translate/translate.ts";

type Messages = Record<string, string>;

/** The English and translated strings as they were in one commit. */
export interface Version {
  english: Messages;
  translation: Messages;
}

/**
 * The strings to translate: new ones, and those whose English is no longer
 * what it was when the current translation was written.
 */
export function staleTexts(now: Version, earlier: Version[]): Text[] {
  return Object.entries(now.english).flatMap(([id, english]) => {
    const currentTranslation = now.translation[id];
    if (currentTranslation === undefined) return [{ id, english }];

    const change = earlier.findIndex(({ translation }) => translation[id] !== currentTranslation);
    const unchanged = change === -1 ? earlier : earlier.slice(0, change);
    const previousEnglish = (unchanged.at(-1) ?? now).english[id];
    return previousEnglish === english
      ? []
      : [{ id, english, previousEnglish, currentTranslation }];
  });
}

/** Writes translations in the English file's layout, with its order and blank lines. */
export function layOutLike(englishFile: string, translation: Messages): string {
  return englishFile.replace(
    /^(\s*("(?:[^"\\]|\\.)*"):\s*)"(?:[^"\\]|\\.)*"/gm,
    (_line, start: string, id: string) => start + JSON.stringify(translation[JSON.parse(id)]),
  );
}

const DIR = "lib/i18n/messages";
const fileOf = (locale: string) => `${DIR}/${locale}.json`;
const git = (...args: string[]) =>
  execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

function messagesAt(commit: string, locale: string): Messages {
  try {
    return JSON.parse(git("show", `${commit}:${fileOf(locale)}`));
  } catch {
    // Before the language was added, or a commit that broke the file.
    return {};
  }
}

if (import.meta.main) {
  const client = createClient({
    projectId: "7j111u8o",
    dataset: "production",
    apiVersion: "2026-10-01",
    useCdn: false,
    token: process.env.SANITY_TRANSLATION,
  });
  const englishFile = readFileSync(fileOf("en"), "utf8");
  const english: Messages = JSON.parse(englishFile);
  const commits = git("log", "--first-parent", "--format=%H", "--", DIR).split("\n").filter(Boolean);

  for (const locale of TARGET_LOCALES) {
    const translation: Messages = JSON.parse(readFileSync(fileOf(locale), "utf8"));
    const earlier = commits.map((commit) => ({
      english: messagesAt(commit, "en"),
      translation: messagesAt(commit, locale),
    }));
    const texts = staleTexts({ english, translation }, earlier);
    const { translations, failed } = await translateTexts(texts, locale, askSanity(client));
    if (failed.size > 0) {
      throw new Error(
        `${locale}: ${[...failed].map(([id, problem]) => `${id}: ${problem}`).join("\n")}`,
      );
    }
    const updated = { ...translation, ...Object.fromEntries(translations) };
    writeFileSync(fileOf(locale), layOutLike(englishFile, updated));
    console.log(`${locale}: translated ${[...translations.keys()].join(", ") || "nothing"}`);
  }
}
