// Miniatures of the site's three real pages as they look today: the home page,
// the Hootsuite case study and the 404. Their headlines are copied by hand, so
// change them here when the real ones change. Each page is a list of parts in a
// 100 × 138 box, and the parts appear in order, so a page draws itself from the
// top down.

import type { HeroSkill } from "@/lib/content/types";

type SkillLayer = HeroSkill["layer"];

export type Pen = {
  context: CanvasRenderingContext2D;
  ink: string;
  paper: string;
  gray: string;
  /** The X-ray layers' colors, which underline the skills in the hero. */
  layers: Record<SkillLayer, string>;
  font: string;
};

export const PAGE = { width: 100, height: 138 };

/** Draws one part. `k` runs 0 to 1 as it appears. */
type Part = (pen: Pen, k: number) => void;
type Paint = "ink" | "paper" | "gray";

/** A bar that grows from its left edge. */
const bar = (x: number, y: number, w: number, h: number, paint: Paint = "gray", radius = h / 2): Part =>
  (pen, k) => {
    pen.context.beginPath();
    pen.context.roundRect(x, y, w * k, h, Math.min(radius, (w * k) / 2));
    pen.context.fillStyle = pen[paint];
    pen.context.fill();
  };

/** An outlined box that grows from its top left corner. */
const frame = (x: number, y: number, w: number, h: number): Part =>
  (pen, k) => {
    pen.context.beginPath();
    pen.context.roundRect(x, y, w * k, h * k, 2 * k);
    pen.context.strokeStyle = pen.ink;
    pen.context.lineWidth = 1;
    pen.context.stroke();
  };

/** Real words, wiped in from the left. `skills` get their layer's underline. */
const words = (
  text: string,
  x: number,
  y: number,
  size: number,
  paint: Paint = "ink",
  skills: [phrase: string, layer: SkillLayer][] = [],
): Part =>
  (pen, k) => {
    const { context } = pen;
    context.save();
    context.beginPath();
    context.rect(x, y - size, (PAGE.width - x) * k, size * 1.4);
    context.clip();
    context.font = `600 ${size}px ${pen.font}`;
    context.letterSpacing = `${-size * 0.03}px`;
    context.fillStyle = pen[paint];
    context.fillText(text, x, y);
    for (const [phrase, layer] of skills) {
      const start = context.measureText(text.slice(0, text.indexOf(phrase))).width;
      context.fillStyle = pen.layers[layer];
      context.fillRect(x + start, y + size * 0.14, context.measureText(phrase).width, size * 0.1);
    }
    context.restore();
  };

const nav: Part[] = [bar(8, 8, 16, 2.6, "ink"), bar(66, 8, 7, 2.6), bar(76, 8, 7, 2.6), bar(86, 8, 6, 2.6)];
const footer = (y: number, ...inside: Part[]): Part[] => [bar(0, y, PAGE.width, PAGE.height - y, "ink", 0), ...inside];

const pages: Part[][] = [
  // "/"
  [
    ...nav,
    words("I’m Chris Sciolla.", 8, 26, 7),
    words("I build marketing sites,", 8, 34.5, 7),
    words("and the components,", 8, 43, 7, "ink", [["components", "components"]]),
    words("tokens, content models", 8, 51.5, 7, "ink", [["tokens", "tokens"], ["content models", "content"]]),
    words("and localization", 8, 60, 7, "ink", [["localization", "locale"]]),
    words("behind them.", 8, 68.5, 7),
    bar(8, 76, 62, 2.6),
    bar(8, 81.5, 48, 2.6),
    bar(8, 90, 26, 8, "ink"),
    bar(40, 92.7, 20, 2.6),
    frame(8, 105, 40, 16),
    frame(52, 105, 40, 16),
    ...footer(127, bar(8, 131, 34, 3, "paper")),
  ],
  // "/work/hootsuite"
  [
    ...nav,
    bar(8, 21, 22, 2.6),
    words("The Hootsuite", 8, 36, 9.8),
    words("marketing site,", 8, 47, 9.8),
    words("as one system", 8, 58, 9.8),
    frame(8, 68, 84, 30),
    bar(16, 80, 16, 6, "ink", 1.5),
    bar(42, 80, 16, 6, "ink", 1.5),
    bar(68, 80, 16, 6, "ink", 1.5),
    bar(8, 106, 84, 2.6),
    bar(8, 111.5, 70, 2.6),
    ...footer(127, bar(8, 131, 34, 3, "paper")),
  ],
  // The 404
  [
    ...nav,
    words("This page", 8, 40, 13.5),
    words("doesn’t exist", 8, 55, 13.5),
    bar(8, 65, 58, 2.6),
    bar(8, 74, 30, 2.6, "ink"),
    ...footer(96, words("Let’s build", 8, 113, 10.5, "paper"), words("something.", 8, 124.5, 10.5, "paper")),
  ],
];

/** Draws page `index` as far as it has got. `drawn` runs 0 to 1. */
export function drawPage(pen: Pen, index: number, drawn: number) {
  const { context } = pen;
  // The paper rolls out first, and clips what's drawn on it.
  const rolled = Math.min(1, drawn / 0.3);
  context.save();
  context.beginPath();
  context.rect(0, 0, PAGE.width, PAGE.height * (1 - (1 - rolled) ** 3));
  context.clip();
  context.fillStyle = pen.paper;
  context.fillRect(0, 0, PAGE.width, PAGE.height);

  const parts = pages[index];
  const each = 0.3;
  parts.forEach((part, i) => {
    // Parts overlap, so the drawing never stalls.
    const starts = 0.12 + (i / parts.length) * (1 - 0.12 - each);
    const k = Math.min(1, (drawn - starts) / each);
    if (k > 0) part(pen, 1 - (1 - k) ** 3);
  });
  context.restore();
}
