import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { DeployArt } from "./DeployArt";
import { DeployHash } from "./DeployHash";
import { DeployProvider } from "./DeployProvider";

function renderWithFooter(hashes: string[]) {
  return render(
    <DeployProvider hashes={hashes}>
      <section aria-label="Tile">
        <DeployArt />
      </section>
      <footer>
        deploy <DeployHash />
      </footer>
    </DeployProvider>,
  );
}

test("Next deploy moves the tile and the footer to the next commit together", async () => {
  const user = userEvent.setup();
  renderWithFooter(["a3f9c21", "7be04d8", "e15c6f0"]);
  const tile = screen.getByRole("region", { name: "Tile" });
  const footer = screen.getByRole("contentinfo");

  expect(within(tile).getByText("a3f9c21")).toBeVisible();
  expect(footer).toHaveTextContent("deploy a3f9c21");

  await user.click(screen.getByRole("button", { name: "Next deploy" }));
  expect(within(tile).getByText("7be04d8")).toBeVisible();
  expect(footer).toHaveTextContent("deploy 7be04d8");
});

test("after the oldest captured commit, it cycles back to the newest", async () => {
  const user = userEvent.setup();
  renderWithFooter(["a3f9c21", "7be04d8"]);
  const next = screen.getByRole("button", { name: "Next deploy" });

  await user.click(next);
  await user.click(next);
  expect(screen.getByRole("contentinfo")).toHaveTextContent("deploy a3f9c21");
});

test("the commit line is announced when it changes", () => {
  renderWithFooter(["a3f9c21"]);
  const tile = screen.getByRole("region", { name: "Tile" });
  expect(within(tile).getByText("a3f9c21").closest("[aria-live]")).toHaveAttribute(
    "aria-live",
    "polite",
  );
});
