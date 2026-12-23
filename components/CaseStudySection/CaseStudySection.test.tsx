import { render, screen, within } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { XrayProvider } from "@/components/xray/XrayProvider";
import type { CaseStudySection as Section } from "@/lib/content/types";
import { CaseStudySection } from "./CaseStudySection";

// CodeBlock is async, which only server rendering supports. It has its own tests,
// and e2e/case-study.spec.ts covers it on the page.
vi.mock("@/components/CodeBlock/CodeBlock", () => ({
  CodeBlock: ({ code }: { code: string }) => <pre>{code}</pre>,
}));

const paragraph = (key: string, ...children: { text: string; marks?: string[] }[]) => ({
  _type: "block",
  _key: key,
  style: "normal",
  markDefs: [{ _type: "link", _key: "docs", href: "https://example.com/docs" }],
  children: children.map((child, i) => ({ _type: "span", _key: `${key}${i}`, marks: [], ...child })),
});

const section: Section = {
  heading: "Content model",
  anchor: "content-model",
  body: [
    paragraph("a", { text: "I designed the content model." }),
    paragraph("b", { text: "Changes ship as migrations." }),
    paragraph("c", { text: "[Chris: a content modeling decision.]" }),
  ],
  diagram: "contentModel",
  result: "135 content types behind one website.",
};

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

const renderBody = (body: Section["body"]) => {
  render(<CaseStudySection locale="en" section={{ ...section, body }} />, {
    wrapper: XrayProvider,
  });
  return screen.getByRole("region", { name: "Content model" });
};

test("bold, italic, inline code and links in a paragraph reach the page", () => {
  const region = renderBody([
    paragraph(
      "a",
      { text: "Use " },
      { text: "transient", marks: ["strong"] },
      { text: " props, " },
      { text: "always", marks: ["em"] },
      { text: ", like " },
      { text: "$active", marks: ["code"] },
      { text: ". See " },
      { text: "the docs", marks: ["docs"] },
    ),
  ]);

  expect(within(region).getByRole("strong")).toHaveTextContent("transient");
  expect(within(region).getByRole("emphasis")).toHaveTextContent("always");
  expect(within(region).getByRole("code")).toHaveTextContent("$active");
  expect(within(region).getByRole("link", { name: "the docs" })).toHaveAttribute(
    "href",
    "https://example.com/docs",
  );
});

test("subheadings sit under the section's heading, and lists are lists", () => {
  const item = { listItem: "bullet", level: 1 };
  const region = renderBody([
    { ...paragraph("a", { text: "Prop soup" }), style: "h3" },
    { ...paragraph("b", { text: "One" }), ...item },
    { ...paragraph("c", { text: "Two" }), ...item },
  ]);

  expect(within(region).getByRole("heading", { level: 3, name: "Prop soup" })).toBeVisible();
  expect(
    within(within(region).getByRole("list")).getAllByRole("listitem").map((li) => li.textContent),
  ).toEqual(["One", "Two"]);
});

test("a code block's snippet is shown between the paragraphs around it", () => {
  const region = renderBody([
    paragraph("a", { text: "Before." }),
    { _type: "code", _key: "b", language: "tsx", code: "const a = 1;" },
    paragraph("c", { text: "After." }),
  ]);

  expect(region).toHaveTextContent("Before.const a = 1;After.");
});

test("an empty line left in Studio adds no empty paragraph", () => {
  const region = renderBody([paragraph("a", { text: "One." }), paragraph("b", { text: "" })]);

  expect(within(region).getAllByRole("paragraph").map((p) => p.textContent)).toEqual([
    "One.",
    expect.stringMatching(/^Result/),
  ]);
});
