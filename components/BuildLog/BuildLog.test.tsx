import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { XrayProvider } from "@/components/xray/XrayProvider";
import type { BuildLogEntry } from "@/lib/content/types";
import type { Locale } from "@/lib/i18n";
import { BuildLog } from "./BuildLog";

const entries: BuildLogEntry[] = [
  {
    date: "2026-12-17",
    title: "Test setup",
    body: "Set up Vitest and Playwright.",
    madeWith: "Claude Code",
  },
  {
    date: null,
    title: "X-ray overlay",
    body: "Built the layers from data attributes on the real elements.",
    madeWith: "Claude Code + hand edits",
  },
];

function renderLog(locale: Locale = "en") {
  render(
    <BuildLog
      locale={locale}
      title="Build log"
      intro="How this site got built."
      entries={entries}
      repoUrl="https://github.com/example/site"
    />,
    { wrapper: XrayProvider },
  );
  return screen.getByRole("region", { name: "Build log" });
}

test("the intro sits between the heading and the entries", () => {
  const log = renderLog();
  const intro = within(log).getByText("How this site got built.");

  expect(intro.previousElementSibling).toBe(within(log).getByRole("heading", { level: 2 }));
  expect(
    intro.compareDocumentPosition(within(log).getAllByRole("article")[0]) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});

test("each entry shows its date, title, description and how it was made", () => {
  const log = renderLog();
  const [dated, undated] = within(log).getAllByRole("article");

  expect(within(dated).getByRole("heading", { level: 3 })).toHaveTextContent("Test setup");
  // The day doesn't shift with the time zone the page was built in.
  expect(within(dated).getByText("Dec 17, 2026")).toHaveAttribute("datetime", "2026-12-17");
  expect(dated).toHaveTextContent("Set up Vitest and Playwright.");
  expect(dated).toHaveTextContent("Claude Code");

  expect(undated).toHaveTextContent("[DATE]");
  expect(undated).toHaveTextContent("Claude Code + hand edits");
});

test("the section links to the repo", () => {
  const log = renderLog();
  expect(within(log).getByRole("link", { name: "See the commits" })).toHaveAttribute(
    "href",
    "https://github.com/example/site",
  );
});

test("dates are written the way the page's language writes them", () => {
  const log = renderLog("it");

  expect(within(log).getByText("17 dic 2026")).toHaveAttribute("datetime", "2026-12-17");
});
