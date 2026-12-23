import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { XrayProvider } from "@/components/xray/XrayProvider";
import type { CaseStudyDiagram as Kind } from "@/lib/content/types";
import { t } from "@/lib/i18n";
import { CaseStudyDiagram } from "./CaseStudyDiagram";
import { DIAGRAMS } from "./diagrams";

const KINDS = Object.keys(DIAGRAMS) as Kind[];

test("there is a diagram for every option the CMS offers", () => {
  expect(KINDS.toSorted()).toEqual(
    ["contentModel", "contentfulApps", "designSystem", "localization", "system"],
  );
});

test.each(KINDS)(
  "the %s diagram is an image with a name and a description, captioned with its title",
  (kind) => {
    render(<CaseStudyDiagram locale="en" kind={kind} />, { wrapper: XrayProvider });
    const title = t("en", `diagram.${kind}.title`);
    const description = t("en", `diagram.${kind}.description`);

    const image = screen.getByRole("img", { name: title });
    expect(image).toHaveAccessibleDescription(description);
    const figure = screen.getByRole("figure");
    expect(figure).toContainElement(image);
    expect(figure.querySelector("figcaption")).toHaveTextContent(title);
  },
);

test("a diagram's words follow the page's language, and product names don't change", () => {
  render(<CaseStudyDiagram locale="en-XA" kind="system" />, { wrapper: XrayProvider });
  const image = screen.getByRole("img", { name: t("en-XA", "diagram.system.title") });

  expect(image).toHaveTextContent(t("en-XA", "diagram.label.contentModel"));
  expect(image).not.toHaveTextContent("Content model");
  expect(image).toHaveTextContent("Smartling");
});
