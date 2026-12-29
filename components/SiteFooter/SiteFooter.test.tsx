import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { SiteFooter } from "./SiteFooter";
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

const settings = {
  name: "Chris Sciolla",
  email: "chris@sciolla.dev",
  githubUrl: "https://github.com/ChrisSki",
  linkedinUrl: "https://linkedin.com/in/chris-sciolla",
  repoUrl: "https://github.com/ChrisSki/sciolla-dev",
  navWork: "Work",
  navLab: "Under the hood",
  navBuildLog: "Build log",
  navAbout: "About",
  navContact: "Contact",
  footerHeadline: "Let’s build something.",
};

test("the footer shows the headline and every way to get in touch", () => {
  render(<SiteFooter locale="en" settings={settings} />, { wrapper: Providers });

  expect(
    screen.getByRole("heading", { name: "Let’s build something." }),
  ).toBeVisible();
  expect(
    screen.getByRole("link", { name: "chris@sciolla.dev" }),
  ).toHaveAttribute("href", "mailto:chris@sciolla.dev");
  expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
    "href",
    settings.githubUrl,
  );
  expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
    "href",
    settings.linkedinUrl,
  );
  expect(screen.getByRole("contentinfo")).toHaveTextContent(
    "Built with Next.js · deploy a3f9c21",
  );
});
