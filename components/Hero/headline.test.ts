import { expect, test } from "vitest";
import type { HeroSkill } from "@/lib/content/types";
import { findSkills } from "./headline";

const skill = (phrase: string, layer: HeroSkill["layer"]): HeroSkill => ({
  phrase,
  layer,
  proof: "Proof.",
});

test("skills are found in the order they're read, whatever order the CMS lists them", () => {
  const headline = "The components and localization behind them.";
  const found = findSkills(headline, [
    skill("localization", "locale"),
    skill("components", "components"),
  ]);

  expect(found.map((m) => headline.slice(m.start, m.end))).toEqual([
    "components",
    "localization",
  ]);
});

test("a phrase the headline doesn't contain, or that overlaps another, is left out", () => {
  const found = findSkills("The content models behind them.", [
    skill("content models", "content"),
    skill("models", "components"),
    skill("tokens", "tokens"),
  ]);

  expect(found.map((m) => m.skill.phrase)).toEqual(["content models"]);
});
