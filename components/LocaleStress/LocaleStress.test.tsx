import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { LocaleStress } from "./LocaleStress";

test("the card appears in four locales, each marked with its language and direction", () => {
  render(<LocaleStress />);
  const cards = within(screen.getByRole("list")).getAllByRole("listitem");

  expect(
    cards.map((card) => [card.getAttribute("lang"), card.getAttribute("dir")]),
  ).toEqual([
    ["en", "ltr"],
    ["de", "ltr"],
    ["it", "ltr"],
    ["ar", "rtl"],
  ]);

  expect(cards[0]).toHaveTextContent("Plan your week");
  expect(cards[0]).toHaveTextContent("Get started");
  expect(cards[1]).toHaveTextContent("Wochenplanung erstellen");
  expect(cards[1]).toHaveTextContent("Jetzt loslegen");
  expect(cards[2]).toHaveTextContent("Pianifica la tua settimana");
  expect(cards[2]).toHaveTextContent("Inizia ora");
  expect(cards[3]).toHaveTextContent("خطط لأسبوعك");
  expect(cards[3]).toHaveTextContent("ابدأ الآن");
});

test("the card's sample button is not a control, since it would do nothing", () => {
  render(<LocaleStress />);
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
});
