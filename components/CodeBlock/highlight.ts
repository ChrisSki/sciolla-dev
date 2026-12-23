import { createCssVariablesTheme, createHighlighterCoreSync } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import css from "shiki/langs/css.mjs";
import html from "shiki/langs/html.mjs";
import javascript from "shiki/langs/javascript.mjs";
import json from "shiki/langs/json.mjs";
import jsx from "shiki/langs/jsx.mjs";
import sh from "shiki/langs/sh.mjs";
import tsx from "shiki/langs/tsx.mjs";
import typescript from "shiki/langs/typescript.mjs";
import type { CodeLanguage } from "@/lib/content/types";

// Server only: importing this from a browser component would ship every grammar.

const grammars: Record<Exclude<CodeLanguage, "text">, typeof tsx> = {
  tsx,
  typescript,
  jsx,
  javascript,
  css,
  html,
  json,
  sh,
};

// Colors are var(--code-token-keyword) and so on, defined in app/tokens.css.
const theme = createCssVariablesTheme({ name: "site", variablePrefix: "--code-" });

const highlighter = createHighlighterCoreSync({
  engine: createJavaScriptRegexEngine(),
  langs: Object.values(grammars),
  themes: [theme],
});

/**
 * Splits code into lines of colored pieces. Cached because Shiki reads the
 * clock, which Next.js doesn't allow in a prerendered page otherwise.
 */
export async function highlight(code: string, language: CodeLanguage) {
  "use cache";
  return highlighter.codeToTokensBase(code, { lang: language, theme: "site" });
}
