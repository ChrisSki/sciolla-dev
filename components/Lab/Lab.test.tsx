import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import type { ReactNode } from "react";
import { DeployProvider } from "@/components/DeployArt/DeployProvider";
import { XrayProvider } from "@/components/xray/XrayProvider";

function Providers({ children }: { children: ReactNode }) {
  return (
    <XrayProvider>
      <DeployProvider hashes={["a3f9c21"]}>{children}</DeployProvider>
    </XrayProvider>
  );
}
import { XrayToggle } from "@/components/xray/XrayToggle";
import { repoMap } from "@/lib/repo-map/repo-map";
import { Lab, radiusExamples } from "./Lab";

test("the Lab opens with its intro and shows its tiles in order", () => {
  render(<Lab intro="Small working pieces." />, { wrapper: Providers });
  const lab = screen.getByRole("region", { name: "Lab" });

  expect(within(lab).getByText("Small working pieces.")).toBeVisible();
  const tiles = within(lab).getAllByRole("article");
  expect(tiles).toHaveLength(4);
  const [slider, locale, chart, replay] = tiles;
  expect(within(slider).getByRole("heading", { level: 3 })).toHaveTextContent("Design to live");
  expect(within(slider).getByRole("slider", { name: "comp to live" })).toBeInTheDocument();
  expect(within(locale).getByRole("heading", { level: 3 })).toHaveTextContent("Locale stress test");
  expect(within(locale).getAllByRole("listitem")).toHaveLength(4);
  expect(within(chart).getByRole("heading", { level: 3 })).toHaveTextContent("This site, visualized");
  expect(within(chart).getByRole("img", { name: /repo's files by type/ })).toBeInTheDocument();
  expect(within(replay).getByRole("heading", { level: 3 })).toHaveTextContent("Replay a deploy");
  expect(within(replay).getByRole("button", { name: "Ship it" })).toBeInTheDocument();
});

test("every file the blast radius offers still exists", () => {
  const paths = repoMap.files.map((file) => file.path);
  expect(paths).toEqual(expect.arrayContaining(radiusExamples));
});

test("with Components on, the tile's tag names its variant", async () => {
  const user = userEvent.setup();
  render(
    <Providers>
      <XrayToggle headline="Headline" />
      <Lab intro="Small working pieces." />
    </Providers>,
  );

  await user.click(screen.getByRole("button", { name: "Components" }));
  expect(screen.getByText('<LabTile variant="slider" />')).toBeInTheDocument();
  expect(screen.getByText('<LabTile variant="locale" />')).toBeInTheDocument();
  expect(screen.getByText('<LabTile variant="chart" />')).toBeInTheDocument();
  expect(screen.getByText('<LabTile variant="generative" />')).toBeInTheDocument();
});
