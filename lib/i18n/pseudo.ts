// en-XA pseudo-locale: accented letters, about 40% longer, wrapped in brackets.
// It shows untranslated strings, clipped text and layouts that can't stretch,
// before a translator ever sees the page.

const ACCENTS: Record<string, string> = {
  a: "å", b: "ƀ", c: "ç", d: "ð", e: "é", g: "ĝ", h: "ĥ", i: "î", k: "ķ",
  l: "ļ", m: "ɱ", n: "ñ", o: "ö", p: "þ", r: "ŕ", s: "š", t: "ţ", u: "ü",
  w: "ŵ", y: "ý", z: "ž",
  A: "Å", C: "Ç", D: "Ð", E: "É", G: "Ĝ", H: "Ĥ", I: "Î", L: "Ļ", N: "Ñ",
  O: "Ö", R: "Ŕ", S: "Š", T: "Ţ", U: "Ü", Y: "Ý", Z: "Ž",
};

const EXPANSION = 0.4;
// "[", " " and "]" already add three characters.
const WRAPPER_LENGTH = 3;

export function pseudo(text: string): string {
  let insidePlaceholder = false;
  let accented = "";
  for (const char of text) {
    // Leave {placeholders} alone so interpolation still finds them.
    if (char === "{") insidePlaceholder = true;
    accented += insidePlaceholder ? char : (ACCENTS[char] ?? char);
    if (char === "}") insidePlaceholder = false;
  }

  const padding = Math.max(
    1,
    Math.round(text.length * EXPANSION) - WRAPPER_LENGTH,
  );
  return `[${accented} ${"·".repeat(padding)}]`;
}
