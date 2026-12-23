import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import type { RepoMap } from "@/lib/repo-map/repo-map";
import { clientMessages } from "@/lib/i18n";
import { MessagesProvider } from "@/lib/i18n/MessagesProvider";
import { BlastRadius } from "./BlastRadius";

function Messages({ children }: { children: ReactNode }) {
  return <MessagesProvider messages={clientMessages("en")}>{children}</MessagesProvider>;
}

// tokens.css < Card.module.css < Card.tsx < page.tsx, with a test on Card.tsx.
// Card.tsx and page.tsx also import each other, as real files sometimes do.
const map: RepoMap = {
  files: [
    { path: "app/page.tsx", kind: "component", lines: 30 },
    { path: "app/tokens.css", kind: "style", lines: 20 },
    { path: "components/Card.module.css", kind: "style", lines: 10 },
    { path: "components/Card.test.tsx", kind: "test", lines: 20 },
    { path: "components/Card.tsx", kind: "component", lines: 10 },
    { path: "lib/url.ts", kind: "logic", lines: 10 },
  ],
  links: [
    [0, 4],
    [4, 0],
    [2, 1],
    [3, 4],
    [4, 2],
  ],
};
const examples = ["app/tokens.css", "components/Card.tsx"];

/** The files drawn dark, with how many links away each one is. */
const darkened = () =>
  Object.fromEntries(
    map.files
      .map(({ path }) => [path, screen.getByTitle(path).dataset.step])
      .filter(([, step]) => step !== undefined),
  );

test("opens on the first example, following links through other files", () => {
  render(<BlastRadius map={map} examples={examples} />, { wrapper: Messages });

  expect(
    screen.getByText("Change tokens.css and it can reach 4 other files. Test files among them: 1."),
  ).toBeVisible();
  expect(screen.getByRole("button", { name: "tokens.css" })).toHaveAttribute("aria-pressed", "true");
  expect(darkened()).toEqual({
    "app/tokens.css": "0",
    "components/Card.module.css": "1",
    "components/Card.tsx": "2",
    "app/page.tsx": "3",
    "components/Card.test.tsx": "3",
  });
});

test("the map's name gives each type's share of the lines", () => {
  render(<BlastRadius map={map} examples={examples} />, { wrapper: Messages });

  expect(
    screen.getByRole("img", { name: /Components 40%, Tests 20%, Logic 10%, Styles 30%/ }),
  ).toBeInTheDocument();
});

test("an example and a block both pick a file", async () => {
  const user = userEvent.setup();
  render(<BlastRadius map={map} examples={examples} />, { wrapper: Messages });

  await user.click(screen.getByRole("button", { name: "Card.tsx" }));
  expect(screen.getByText(/^Change Card\.tsx and it can reach 2 other files/)).toBeVisible();
  expect(screen.getByRole("button", { name: "Card.tsx" })).toHaveAttribute("aria-pressed", "true");

  await user.click(screen.getByTitle("components/Card.test.tsx"));
  expect(screen.getByText("Nothing else in the repo depends on Card.test.tsx.")).toBeVisible();
  expect(screen.getByRole("button", { name: "Card.tsx" })).toHaveAttribute("aria-pressed", "false");

  expect(darkened()).toEqual({ "components/Card.test.tsx": "0" });
});

test("files that share a name are told apart by their path", async () => {
  const user = userEvent.setup();
  const twins: RepoMap = {
    files: [
      { path: "app/page.tsx", kind: "component", lines: 5 },
      { path: "app/work/page.tsx", kind: "component", lines: 5 },
      { path: "a.test.ts", kind: "test", lines: 5 },
      { path: "lib/url.ts", kind: "logic", lines: 5 },
      { path: "app/tokens.css", kind: "style", lines: 5 },
    ],
    links: [[2, 1]],
  };
  render(<BlastRadius map={twins} examples={["app/tokens.css"]} />, { wrapper: Messages });

  await user.click(screen.getByTitle("app/work/page.tsx"));
  expect(screen.getByText("Change app/work/page.tsx and it can reach 1 other file.")).toBeVisible();
});
