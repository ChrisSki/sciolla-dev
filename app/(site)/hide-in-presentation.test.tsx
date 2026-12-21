import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

const presentation = vi.hoisted(() => ({ value: null as boolean | null }));

vi.mock("next-sanity/hooks", () => ({ useIsPresentationTool: () => presentation.value }));

const { HideInPresentation } = await import("./hide-in-presentation");

beforeEach(() => {
  presentation.value = null;
});

function renderBanner() {
  render(
    <HideInPresentation>
      <button type="submit">Exit preview</button>
    </HideInPresentation>,
  );
}

test("in a draft preview tab, the exit button shows", () => {
  presentation.value = false;
  renderBanner();

  expect(screen.getByRole("button", { name: "Exit preview" })).toBeVisible();
});

test("inside Studio's Presentation tool, the exit button is gone, so it can't cut the connection", () => {
  presentation.value = true;
  renderBanner();

  expect(screen.queryByRole("button", { name: "Exit preview" })).toBeNull();
});
