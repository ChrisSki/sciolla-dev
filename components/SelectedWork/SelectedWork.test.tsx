import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { XrayProvider } from "@/components/xray/XrayProvider";
import { XrayToggle } from "@/components/xray/XrayToggle";
import type { CaseStudy } from "@/lib/content/types";
import { SelectedWork } from "./SelectedWork";

const caseStudies: CaseStudy[] = [
  {
    company: "Hootsuite",
    year: "2024–present",
    title: "Design system components in Next.js",
    result: "275+ React components.",
    illustration: "components",
    order: 1,
    anchor: "design-system",
  },
  {
    company: "Hootsuite",
    year: "2024–present",
    title: "Content models in Contentful",
    result: "135 content types.",
    illustration: "contentModel",
    order: 2,
    anchor: "content-model",
  },
  {
    company: "Hootsuite",
    year: "2024–present",
    title: "Localization with Smartling",
    result: "7 locales from one content source.",
    illustration: "locales",
    order: 3,
    anchor: "localization",
  },
];

test("each case study is a card whose title links to its section on the case study page", () => {
  render(<SelectedWork caseStudies={caseStudies} />, { wrapper: XrayProvider });

  const section = screen.getByRole("region", { name: "Selected work" });
  const cards = within(section).getAllByRole("article");
  expect(cards).toHaveLength(3);

  cards.forEach((card, i) => {
    const study = caseStudies[i];
    // The link is named by the title alone, not the whole card.
    const link = within(card).getByRole("link");
    expect(link).toHaveAccessibleName(study.title);
    expect(link).toHaveAttribute("href", `/work/hootsuite#${study.anchor}`);
    expect(within(card).getByRole("heading", { level: 3 })).toContainElement(link);
    expect(card).toHaveTextContent(`${study.company} · ${study.year}`);
    expect(card).toHaveTextContent(study.result);
  });
});

test("the illustrations are hidden from assistive technology", () => {
  const { container } = render(<SelectedWork caseStudies={caseStudies} />, {
    wrapper: XrayProvider,
  });

  const drawings = container.querySelectorAll("article > svg");
  expect(drawings).toHaveLength(3);
  for (const svg of drawings) expect(svg).toHaveAttribute("aria-hidden", "true");
});

test("with Components on, every card shows its X-ray tag", async () => {
  const user = userEvent.setup();
  render(
    <XrayProvider>
      <XrayToggle headline="Headline" />
      <SelectedWork caseStudies={caseStudies} />
    </XrayProvider>,
  );

  expect(screen.queryAllByText("<CaseStudyCard />")).toHaveLength(0);
  await user.click(screen.getByRole("button", { name: "Components" }));
  expect(screen.getAllByText("<CaseStudyCard />")).toHaveLength(3);
});
