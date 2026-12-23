import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import type { ReactNode } from "react";
import { DeployProvider } from "@/components/DeployArt/DeployProvider";
import { XrayProvider } from "@/components/xray/XrayProvider";
import { clientMessages } from "@/lib/i18n";
import { MessagesProvider } from "@/lib/i18n/MessagesProvider";
import fixtures from "@/lib/content/fixtures.json";

function Layout({ children }: { children: ReactNode }) {
  return (
    <MessagesProvider messages={clientMessages("en")}>
      <XrayProvider>
        <DeployProvider hashes={["a3f9c21"]}>{children}</DeployProvider>
      </XrayProvider>
    </MessagesProvider>
  );
}

const notFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
);

// CodeBlock is async, which only server rendering supports. It has its own tests,
// and e2e/case-study.spec.ts covers it on the page.
vi.mock("@/components/CodeBlock/CodeBlock", () => ({
  CodeBlock: ({ code }: { code: string }) => <pre>{code}</pre>,
}));
vi.mock("next/navigation", () => ({ notFound }));
vi.mock("next/cache", () => ({ cacheTag: vi.fn() }));
vi.mock("next/headers", () => ({
  draftMode: async () => ({ isEnabled: false }),
}));

const { default: CaseStudy, generateStaticParams } = await import("./page");

const hootsuite = fixtures.caseStudyPages[0];
const params = (slug: string) => ({
  params: Promise.resolve({ lang: "en", slug }),
  searchParams: Promise.resolve({}),
});

beforeEach(() => {
  vi.stubEnv("CONTENT_SOURCE", "fixtures");
  notFound.mockClear();
});

test("the CMS's case study slugs are prerendered", async () => {
  expect(await generateStaticParams()).toEqual([{ slug: "hootsuite" }]);
});

test("the header gives the title, summary, role, dates and stack, and a way back to the cards", async () => {
  render(await CaseStudy(params("hootsuite")), { wrapper: Layout });

  const header = screen.getAllByRole("banner")[1];
  expect(within(header).getByRole("heading", { level: 1 })).toHaveTextContent(
    hootsuite.title,
  );
  expect(header).toHaveTextContent(hootsuite.summary);
  expect(header).toHaveTextContent(`Role${hootsuite.role}`);
  expect(header).toHaveTextContent(`Dates${hootsuite.dates}`);
  expect(header).toHaveTextContent(`Stack${hootsuite.stack.join(", ")}`);
  expect(
    within(header).getByRole("link", { name: "Selected work" }),
  ).toHaveAttribute("href", "/#work");
});

test("the contents list links to every section, in order", async () => {
  render(await CaseStudy(params("hootsuite")), { wrapper: Layout });

  const contents = screen.getByRole("navigation", { name: "Contents" });
  const links = within(contents).getAllByRole("link");
  expect(links.map((link) => link.textContent)).toEqual(
    hootsuite.sections.map((s) => s.heading),
  );
  for (const [i, link] of links.entries()) {
    const anchor = hootsuite.sections[i].anchor;
    expect(link).toHaveAttribute("href", `#${anchor}`);
    expect(document.getElementById(anchor)).toHaveAccessibleName(
      hootsuite.sections[i].heading,
    );
  }
});

test("the main nav leads back to the homepage's sections", async () => {
  render(await CaseStudy(params("hootsuite")), { wrapper: Layout });

  const nav = screen.getByRole("navigation", { name: "Main" });
  expect(within(nav).getByRole("link", { name: "Work" })).toHaveAttribute(
    "href",
    "/#work",
  );
  expect(within(nav).getByRole("link", { name: "Chris Sciolla" })).toHaveAttribute(
    "href",
    "/",
  );
});

test("an unknown slug shows the not-found page", async () => {
  await expect(CaseStudy(params("not-a-case-study"))).rejects.toThrow(
    "NEXT_NOT_FOUND",
  );
  expect(notFound).toHaveBeenCalled();
});
