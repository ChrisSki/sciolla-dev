import ar from "./messages/ar.json";
import de from "./messages/de.json";
import en from "./messages/en.json";
import it from "./messages/it.json";
import { fill, type Vars } from "./fill";
import { pseudo } from "./pseudo";

// This file holds every language, so browser components must not import it
// (types are fine). They get the page's language from useT().

export type Locale = "en" | "de" | "it" | "ar" | "en-XA";
export type MessageId = keyof typeof en;

const messages: Record<
  Exclude<Locale, "en-XA">,
  Partial<Record<MessageId, string>>
> = { en, de, it, ar };

/** The languages the site is published in, as they appear in app/i18n/[lang]. */
export const SITE_LOCALES = ["en", "it", "de"] as const satisfies Locale[];

/**
 * The locale to render a /i18n/[lang] page in, or null if the site isn't
 * published in it. The dev flag turns the English site en-XA.
 */
export function siteLocale(lang: string): Locale | null {
  const locale = SITE_LOCALES.find((published) => published === lang);
  if (!locale) return null;
  return locale === "en" && process.env.NEXT_PUBLIC_PSEUDO_LOCALE === "1" ? "en-XA" : locale;
}

/** A page's public address in a locale. English has no prefix. */
export function localePath(locale: Locale, path: string): string {
  if (locale === "en" || locale === "en-XA") return path;
  return `/${locale}${path.replace(/^\/(?=$|#)/, "")}`;
}

const LANGUAGE_NAMES: Record<(typeof SITE_LOCALES)[number], string> = {
  en: "English",
  it: "Italiano",
  de: "Deutsch",
};

/** A site language's own name for itself. */
export function languageName(locale: Locale): string {
  return (LANGUAGE_NAMES as Partial<Record<Locale, string>>)[locale] ?? LANGUAGE_NAMES.en;
}

/** A page's address in every language, for its hreflang tags. */
export function languageAlternates(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(SITE_LOCALES.map((locale) => [locale, localePath(locale, path)])),
    "x-default": path,
  };
}

/**
 * Looks up a UI string. Missing translations fall back to English, and en-XA
 * is generated from English. {name} placeholders are filled from vars.
 */
export function t(locale: Locale, id: MessageId, vars?: Vars): string {
  const template =
    locale === "en-XA"
      ? pseudo(en[id])
      : (messages[locale][id] ?? en[id]);
  return fill(template, vars);
}

/** The strings browser components use. Only these are sent to the browser. */
const CLIENT_PREFIXES = [
  "xray.",
  "lab.newsletter.",
  "lab.radius.",
  "lab.replay.",
  "lab.slider.",
] as const;

export type ClientMessageId = Extract<
  MessageId,
  `${(typeof CLIENT_PREFIXES)[number]}${string}`
>;

export function clientMessages(locale: Locale): Record<ClientMessageId, string> {
  const ids = (Object.keys(en) as MessageId[]).filter((id) =>
    CLIENT_PREFIXES.some((prefix) => id.startsWith(prefix)),
  );
  return Object.fromEntries(ids.map((id) => [id, t(locale, id)])) as Record<
    ClientMessageId,
    string
  >;
}
