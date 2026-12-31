import type { Check, Text } from "./translate.ts";

// Finds the text in a CMS document, and builds the document's translation.
// Everything that isn't text (dates, links, code, options) comes from English.

/** Fields to translate, wherever they are in a document. */
export const TRANSLATED_FIELDS = new Set([
  "aboutIntro",
  "aboutTitle",
  "body",
  "buildLogIntro",
  "buildLogTitle",
  "dates",
  "description",
  "footerHeadline",
  "heading",
  "headline",
  "intro",
  "labIntro",
  "labTitle",
  "navAbout",
  "navBuildLog",
  "navContact",
  "navLab",
  "navWork",
  "phrase",
  "proof",
  "result",
  "role",
  "summary",
  "title",
  "workTitle",
  "year",
  "years",
]);

/** Matches the limits in sanity/schemaTypes/objects.ts. The API doesn't enforce them. */
const MAX_LENGTH: Record<string, number> = { "seo.title": 70, "seo.description": 170 };

export type Doc = { _id: string; _type: string } & Record<string, unknown>;

interface Span {
  _key: string;
  _type: string;
  text: string;
  marks?: string[];
}

interface Block {
  _type: "block";
  children: Span[];
  markDefs?: { _key: string }[];
}

type Content = string | Block;

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isBlock = (value: unknown): value is Block => isObject(value) && value._type === "block";

/** Copies a value, passing each piece of text to `replace` with its path. */
function mapText(
  value: unknown,
  replace: (content: Content, path: string) => unknown,
  path = "",
  field = "",
): unknown {
  if (isBlock(value) || (typeof value === "string" && TRANSLATED_FIELDS.has(field) && value)) {
    return replace(value, path);
  }
  if (Array.isArray(value)) {
    return value.map((item, i) =>
      mapText(item, replace, `${path}[${isObject(item) && item._key ? item._key : i}]`),
    );
  }
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, child]) => [
      key,
      mapText(child, replace, path ? `${path}.${key}` : key, key),
    ]),
  );
}

function contentOf(doc: Doc | null | undefined): Map<string, Content> {
  const found = new Map<string, Content>();
  mapText(doc, (content, path) => found.set(path, content));
  return found;
}

/** A block with formatting goes to the translator as <0>one</0><1>two</1>. */
function toText(content: Content): string {
  if (typeof content === "string") return content;
  const { children } = content;
  return children.length === 1
    ? children[0].text
    : children.map(({ text }, i) => `<${i}>${text}</${i}>`).join("");
}

function fromText(english: Content, translation: string): Content {
  if (typeof english === "string") return translation;
  const { children } = english;
  if (children.length === 1) {
    return { ...english, children: [translateSpan(children[0], translation)] };
  }
  // Another language can need the pieces in another order.
  const pieces = [...translation.matchAll(/<(\d+)>([\s\S]*?)<\/\1>/g)];
  return { ...english, children: pieces.map(([, i, text]) => translateSpan(children[+i], text)) };
}

const translateSpan = (span: Span, text: string): Span =>
  span.marks?.includes("code") ? span : { ...span, text };

/** Changes whenever a piece of text needs translating again. */
const fingerprint = (content: Content | undefined) =>
  content === undefined || typeof content === "string"
    ? content
    : JSON.stringify(content.children.map(({ text, marks = [] }) => [text, marks]));

/** The headline's words that become buttons have to match it, so they change together. */
const isHeroWording = (path: string) => /^hero\.(headline|skills\[.+\]\.phrase)$/.test(path);

export const checkHeroWording: Check = (translations) => {
  const headline = translations.get("hero.headline");
  const wording = [...translations].filter(([id]) => isHeroWording(id));
  const lost = wording.filter(([, text]) => headline && !headline.includes(text));
  return new Map(
    lost.length === 0
      ? []
      : wording.map(([id]) => [
          id,
          `hero.headline must contain every phrase word for word. It didn't contain: ${lost.map(([, text]) => text).join(", ")}.`,
        ]),
  );
};

/** The texts whose English changed, or that have no translation yet. */
export function changedTexts(before: Doc | null, after: Doc, translation?: Doc | null): Text[] {
  const previous = contentOf(before);
  const current = contentOf(translation);
  const english = [...contentOf(after)];
  const changed = new Set(
    english
      .filter(
        ([path, content]) =>
          fingerprint(previous.get(path)) !== fingerprint(content) || !current.has(path),
      )
      .map(([path]) => path),
  );
  const heroChanged = [...changed].some(isHeroWording);

  return english
    .filter(([path]) => changed.has(path) || (heroChanged && isHeroWording(path)))
    .map(([path, content]) => {
      const was = previous.get(path);
      const now = current.get(path);
      return {
        id: path,
        english: toText(content),
        ...(was && now && { previousEnglish: toText(was), currentTranslation: toText(now) }),
        ...(MAX_LENGTH[path] && { maxLength: MAX_LENGTH[path] }),
      };
    });
}

/**
 * Builds a translation from the English document. Text comes from the new
 * translations, then the current ones, then English, as the site does.
 *
 * `source` is the English that was translated. If someone published newer
 * English meanwhile, its text is left for the run that publish started.
 */
export function applyTranslations(
  english: Doc,
  source: Doc,
  translations: ReadonlyMap<string, string>,
  current: (Doc | null | undefined)[],
): Record<string, unknown> {
  const translated = contentOf(source);
  const existing = current.map(contentOf);

  return mapText(english, (content, path) => {
    const translation = translations.get(path);
    if (
      translation !== undefined &&
      fingerprint(translated.get(path)) === fingerprint(content)
    ) {
      return fromText(content, translation);
    }
    const kept = existing.map((texts) => texts.get(path)).find((text) => text !== undefined);
    if (isBlock(content) && isBlock(kept)) {
      return { ...content, children: kept.children, markDefs: kept.markDefs };
    }
    return kept ?? content;
  }) as Record<string, unknown>;
}
