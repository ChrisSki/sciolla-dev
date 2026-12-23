import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { XrayProvider } from "@/components/xray/XrayProvider";
import { clientMessages } from "@/lib/i18n";
import { MessagesProvider } from "@/lib/i18n/MessagesProvider";
import type { PageHero } from "@/lib/content/types";
import { Hero } from "./Hero";

function Providers({ children }: { children: ReactNode }) {
  return (
    <MessagesProvider messages={clientMessages("en")}>
      <XrayProvider>{children}</XrayProvider>
    </MessagesProvider>
  );
}

const hero: PageHero = {
  headline: "I’m Sam. I build sites, and the components behind them.",
  intro: "Press a colored word.",
  skills: [{ phrase: "components", layer: "components", proof: "I built 12 of them." }],
};

test("the hero shows the headline as the page heading, the intro, then links to the work and the CV", () => {
  render(<Hero locale="en" hero={hero} />, { wrapper: Providers });

  const heading = screen.getByRole("heading", { level: 1 });
  expect(heading).toHaveTextContent(hero.headline);
  expect(screen.getByText(hero.intro)).toBeVisible();
  // Nothing sits above the headline: no eyebrow label.
  expect(heading.previousElementSibling).toBeNull();
  expect(screen.getByRole("link", { name: "See my work" })).toHaveAttribute("href", "#work");
  expect(screen.getByRole("link", { name: "Download CV" })).toHaveAttribute("download");
});

test("a headline that names none of the skills is plain text", () => {
  render(<Hero locale="en" hero={{ ...hero, headline: "I build interfaces." }} />, {
    wrapper: Providers,
  });

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("I build interfaces.");
  expect(screen.queryByRole("button")).toBeNull();
});
