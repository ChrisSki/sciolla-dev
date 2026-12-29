import { describe, expect, test } from "vitest";
import { clientMessages, localePath, SITE_LOCALES, siteLocale, t } from "./index";
import de from "./messages/de.json";
import en from "./messages/en.json";
import italian from "./messages/it.json";
import { pseudo } from "./pseudo";

describe("pseudo()", () => {
  const headline = "I build interfaces, and the systems behind them.";

  test("gives the same output every time", () => {
    expect(pseudo(headline)).toBe(pseudo(headline));
  });

  test("brackets the string and swaps in accented letters", () => {
    const result = pseudo(headline);

    expect(result.startsWith("[")).toBe(true);
    expect(result.endsWith("]")).toBe(true);
    expect(result).toContain("îñţéŕfåçéš");
    expect(result).not.toContain("interfaces");
  });

  test("makes text roughly 40% longer", () => {
    const ratio = pseudo(headline).length / headline.length;

    expect(ratio).toBeGreaterThanOrEqual(1.35);
    expect(ratio).toBeLessThanOrEqual(1.45);
  });

  test("leaves {placeholders} intact", () => {
    expect(pseudo("{layer} layer on")).toContain("{layer}");
  });
});

describe("t()", () => {
  test("returns the string for the locale", () => {
    expect(t("de", "lab.locale.cardAction")).toBe("Jetzt loslegen");
    expect(t("ar", "lab.locale.cardAction")).toBe("ابدأ الآن");
  });

  test("falls back to English when a translation is missing", () => {
    expect(t("ar", "nav.label")).toBe("Main");
  });

  test("generates en-XA from English", () => {
    expect(t("en-XA", "lab.locale.cardAction")).toBe(pseudo("Get started"));
  });

  test("fills placeholders, including in the pseudo-locale", () => {
    expect(t("en", "xray.announce.on", { layer: "Tokens" })).toBe(
      "Tokens layer on",
    );
    expect(t("en-XA", "lab.radius.picture", { shares: "May 3" })).toContain(
      "May 3",
    );
  });
});

test("English pages have no language prefix, and other languages do", () => {
  expect(localePath("en", "/work/hootsuite#overview")).toBe("/work/hootsuite#overview");
  expect(localePath("it", "/")).toBe("/it");
  expect(localePath("it", "/#work")).toBe("/it#work");
  expect(localePath("it", "/work/hootsuite#overview")).toBe("/it/work/hootsuite#overview");
});

test("every published language has every UI string, with the same placeholders", () => {
  const messages: Record<(typeof SITE_LOCALES)[number], Record<string, string>> = {
    en,
    it: italian,
    de,
  };
  const placeholders = (text = "") => (text.match(/\{\w+\}/g) ?? []).sort();

  for (const locale of SITE_LOCALES) {
    expect(Object.keys(messages[locale]).sort(), locale).toEqual(Object.keys(en).sort());
    for (const [id, english] of Object.entries(en)) {
      expect(placeholders(messages[locale][id]), `${locale} ${id}`).toEqual(placeholders(english));
    }
  }
});

test("only published languages have a site", () => {
  expect(siteLocale("en")).toBe("en");
  expect(siteLocale("fr")).toBeNull();
});

test("the browser gets the strings its components use, in one language, and no others", () => {
  const messages = clientMessages("en");

  expect(messages["xray.turnOff"]).toBe("Turn X-ray off");
  expect(messages).not.toHaveProperty("nav.label");
  expect(clientMessages("en-XA")["xray.turnOff"]).toBe(pseudo("Turn X-ray off"));
});
