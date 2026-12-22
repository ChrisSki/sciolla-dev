import ar from "./messages/ar.json";
import de from "./messages/de.json";
import en from "./messages/en.json";
import it from "./messages/it.json";
import { pseudo } from "./pseudo";

export type Locale = "en" | "de" | "it" | "ar" | "en-XA";
export type MessageId = keyof typeof en;

const messages: Record<
  Exclude<Locale, "en-XA">,
  Partial<Record<MessageId, string>>
> = { en, de, it, ar };

/** The locale UI chrome renders in. The dev flag turns the whole site en-XA. */
export const uiLocale: Locale =
  process.env.NEXT_PUBLIC_PSEUDO_LOCALE === "1" ? "en-XA" : "en";

/**
 * Looks up a UI string. Missing translations fall back to English, and en-XA
 * is generated from English. {name} placeholders are filled from vars.
 */
export function t(
  locale: Locale,
  id: MessageId,
  vars: Record<string, string> = {},
): string {
  const template =
    locale === "en-XA"
      ? pseudo(en[id])
      : (messages[locale][id] ?? en[id]);
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? vars[name] : match,
  );
}
