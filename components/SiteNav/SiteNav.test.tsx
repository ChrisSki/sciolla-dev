import { render, screen, within } from "@testing-library/react";
import { expect, test } from "vitest";
import { SiteNav } from "./SiteNav";
import { XrayProvider } from "@/components/xray/XrayProvider";

test("the main nav shows the name and links to each section", () => {
  render(<SiteNav name="Chris Sciolla" />, { wrapper: XrayProvider });

  const nav = screen.getByRole("navigation", { name: "Main" });
  const links = within(nav).getAllByRole("link");

  expect(links.map((link) => link.textContent)).toEqual([
    "Chris Sciolla",
    "Work",
    "Lab",
    "Build log",
    "About",
    "Contact",
  ]);
  expect(within(nav).getByRole("link", { name: "Contact" })).toHaveAttribute(
    "href",
    "#contact",
  );
});
