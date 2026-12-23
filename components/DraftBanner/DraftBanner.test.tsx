import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { DraftBanner } from "./DraftBanner";

test("the draft banner says the page shows unpublished changes and offers a way out", () => {
  render(<DraftBanner locale="en" />);

  const banner = screen.getByRole("region", { name: "Draft preview" });
  expect(banner).toHaveTextContent("You’re seeing unpublished changes.");
  const exit = screen.getByRole("button", { name: "Exit preview" });
  expect(exit.closest("form")).toHaveAttribute("action", "/api/draft-mode/disable");
  expect(exit.closest("form")).toHaveAttribute("method", "post");
});
