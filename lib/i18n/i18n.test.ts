import { describe, expect, test } from "vitest";
import { t } from "./index";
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
    expect(t("de", "nav.work")).toBe("Work");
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
