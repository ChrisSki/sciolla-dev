import { render, screen, within } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { XrayProvider } from "@/components/xray/XrayProvider";
import type { CaseStudySection as Section } from "@/lib/content/types";
import { CaseStudySection, toParagraphs } from "./CaseStudySection";

const section: Section = {
  heading: "Content model",
  anchor: "content-model",
  body: "I designed the content model.\n\nChanges ship as migrations.\n  \n[Chris: a content modeling decision.]",
  diagram: "contentModel",
  result: "135 content types behind one website.",
};

describe("toParagraphs", () => {
  test("splits on blank lines, including lines with only spaces, and drops empties", () => {
    expect(toParagraphs("One.\n\nTwo.\n   \nThree.\n\n\n")).toEqual([
      "One.",
      "Two.",
      "Three.",
    ]);
  });

  test("keeps a single line break inside its paragraph", () => {
    expect(toParagraphs("One line\nand the next.")).toEqual([
      "One line\nand the next.",
    ]);
  });
});

test("a reader sees the section's heading, each paragraph, the diagram and the result", () => {
  render(<CaseStudySection locale="en" section={section} />, { wrapper: XrayProvider });

  const region = screen.getByRole("region", { name: "Content model" });
  // Links from the homepage cards and the contents list land here.
  expect(region).toHaveAttribute("id", "content-model");
  expect(
    within(region).getByRole("heading", { level: 2, name: "Content model" }),
  ).toBeVisible();

  expect(within(region).getByText("I designed the content model.")).toBeVisible();
  expect(within(region).getByText("Changes ship as migrations.")).toBeVisible();
  expect(
    within(region).getByRole("img", { name: "Model changes ship as migrations" }),
  ).toBeVisible();
  expect(region).toHaveTextContent("Result135 content types behind one website.");
});

test("Chris's unfinished notes stay visible on the page", () => {
  render(<CaseStudySection locale="en" section={section} />, { wrapper: XrayProvider });

  expect(screen.getByText("[Chris: a content modeling decision.]")).toBeVisible();
});

test("a section without a diagram or result shows neither", () => {
  render(
    <CaseStudySection locale="en"
      section={{ ...section, diagram: null, result: null }}
    />,
    { wrapper: XrayProvider },
  );

  const region = screen.getByRole("region", { name: "Content model" });
  expect(within(region).queryByRole("img")).toBeNull();
  expect(region).not.toHaveTextContent("Result");
});
