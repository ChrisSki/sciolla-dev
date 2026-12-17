import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Hero } from "./Hero";
import { XrayProvider } from "@/components/xray/XrayProvider";

const hero = {
  headline: "I build interfaces, and the systems behind them.",
  intro: "I build design systems and the pages they power.",
};

test("the hero shows the headline as the page heading, then the intro", () => {
  render(<Hero hero={hero} />, { wrapper: XrayProvider });

  const heading = screen.getByRole("heading", { level: 1 });
  expect(heading).toHaveTextContent(hero.headline);
  expect(screen.getByText(hero.intro)).toBeVisible();
  // Nothing sits above the headline: no eyebrow label.
  expect(heading.previousElementSibling).toBeNull();
});
