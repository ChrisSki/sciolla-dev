import { expect, test } from "vitest";
import fixtures from "@/lib/content/fixtures.json";
import messages from "@/lib/i18n/messages/en.json";
import { drawPage, type Pen } from "./pages";

/** The words a finished page shows, in reading order. */
function wordsOn(index: number) {
  const shown: string[] = [];
  const context = new Proxy({} as CanvasRenderingContext2D, {
    get: (_, name) => {
      if (name === "fillText") return (text: string) => shown.push(text);
      if (name === "measureText") return (text: string) => ({ width: text.length });
      return () => {};
    },
    set: () => true,
  });
  const layers = { components: "", tokens: "", content: "", locale: "" };
  const pen: Pen = { context, ink: "", paper: "", gray: "", font: "", layers };
  drawPage(pen, index, 1);
  return shown.join(" ");
}

test("each miniature shows the headline of the page it stands for", () => {
  expect(wordsOn(0)).toBe(fixtures.pages[0].hero.headline);
  expect(wordsOn(1)).toBe(fixtures.caseStudyPages[0].title);
  expect(wordsOn(2)).toBe(`${messages["notFound.title"]} ${fixtures.siteSettings.footerHeadline}`);
});
