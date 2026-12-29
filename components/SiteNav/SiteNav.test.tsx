import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { SiteNav } from "./SiteNav";
import { XrayProvider } from "@/components/xray/XrayProvider";
import fixtures from "@/lib/content/fixtures.json";

test("the main nav shows the name and links to each section", () => {
  render(<SiteNav locale="en" settings={fixtures.siteSettings} />, { wrapper: XrayProvider });

  const nav = screen.getByRole("navigation", { name: "Main" });
  const sections = within(nav).getAllByRole("list")[0];
  const links = [within(nav).getAllByRole("link")[0], ...within(sections).getAllByRole("link")];
  const names = ["Chris Sciolla", "Work", "Under the hood", "Build log", "About", "Contact"];

  expect(links).toHaveLength(names.length);
  names.forEach((name, i) => expect(links[i]).toHaveAccessibleName(name));
  expect(within(nav).getByRole("link", { name: "Contact" })).toHaveAttribute(
    "href",
    "#contact",
  );
});
