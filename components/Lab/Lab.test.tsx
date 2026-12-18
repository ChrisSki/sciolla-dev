import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { XrayProvider } from "@/components/xray/XrayProvider";
import { XrayToggle } from "@/components/xray/XrayToggle";
import { Lab } from "./Lab";

test("the Lab opens with its intro and shows its tiles in order", () => {
  render(<Lab intro="Small working pieces." />, { wrapper: XrayProvider });
  const lab = screen.getByRole("region", { name: "Lab" });

  expect(within(lab).getByText("Small working pieces.")).toBeVisible();
  const [slider, locale, chart] = within(lab).getAllByRole("article");
  expect(within(slider).getByRole("heading", { level: 3 })).toHaveTextContent("Design to live");
  expect(within(slider).getByRole("slider", { name: "comp to live" })).toBeInTheDocument();
  expect(within(locale).getByRole("heading", { level: 3 })).toHaveTextContent("Locale stress test");
  expect(within(locale).getAllByRole("listitem")).toHaveLength(4);
  expect(within(chart).getByRole("heading", { level: 3 })).toHaveTextContent("This site, visualized");
  expect(within(chart).getByRole("img", { name: /components per month/ })).toBeInTheDocument();
});

test("with Components on, the tile's tag names its variant", async () => {
  const user = userEvent.setup();
  render(
    <XrayProvider>
      <XrayToggle headline="Headline" />
      <Lab intro="Small working pieces." />
    </XrayProvider>,
  );

  await user.click(screen.getByRole("button", { name: "Components" }));
  expect(screen.getByText('<LabTile variant="slider" />')).toBeInTheDocument();
  expect(screen.getByText('<LabTile variant="locale" />')).toBeInTheDocument();
  expect(screen.getByText('<LabTile variant="chart" />')).toBeInTheDocument();
});
