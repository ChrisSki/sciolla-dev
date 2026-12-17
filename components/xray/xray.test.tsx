import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import { Hero } from "@/components/Hero/Hero";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { XrayProvider } from "./XrayProvider";

const hero = {
  headline: "I build interfaces, and the systems behind them.",
  intro: "I build design systems and the pages they power.",
};

const settings = {
  name: "Chris Sciolla",
  email: "hello@example.com",
  githubUrl: "https://github.com/example",
  linkedinUrl: "https://www.linkedin.com/in/example",
  repoUrl: "https://github.com/example/site",
  footerHeadline: "Let’s build something.",
};

const TAGS = ["<SiteNav />", "<Hero />", "<XrayToggle />", "<SiteFooter />"];

function renderPage() {
  return render(
    <XrayProvider>
      <SiteNav name={settings.name} />
      <main>
        <Hero hero={hero} />
      </main>
      <SiteFooter settings={settings} />
    </XrayProvider>,
  );
}

function layerButtons() {
  const group = screen.getByRole("group", { name: "X-ray layers" });
  return within(group).getAllByRole("button");
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

test("X-ray offers six layer buttons, with Off pressed by default", () => {
  renderPage();

  expect(layerButtons().map((button) => button.textContent)).toEqual([
    "Off",
    "Components",
    "Tokens",
    "Content",
    "Locale",
    "All",
  ]);
  expect(screen.getByRole("button", { name: "Off" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("clicking a layer button presses only that button", async () => {
  const user = userEvent.setup();
  renderPage();

  for (const name of ["Components", "Tokens", "Content", "Locale", "All", "Off"]) {
    await user.click(screen.getByRole("button", { name }));
    const pressed = layerButtons().filter(
      (button) => button.getAttribute("aria-pressed") === "true",
    );
    expect(pressed.map((button) => button.textContent)).toEqual([name]);
  }
});

test("with Components on, each section shows its tag; with it off, no tags are in the page", async () => {
  const user = userEvent.setup();
  renderPage();

  for (const tag of TAGS) expect(screen.queryByText(tag)).toBeNull();

  await user.click(screen.getByRole("button", { name: "Components" }));
  for (const tag of TAGS) expect(screen.getByText(tag)).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Off" }));
  for (const tag of TAGS) expect(screen.queryByText(tag)).toBeNull();
});

test("other single layers don't show component tags, but All does", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "Tokens" }));
  expect(screen.queryByText("<Hero />")).toBeNull();

  await user.click(screen.getByRole("button", { name: "All" }));
  expect(screen.getByText("<Hero />")).toBeInTheDocument();
});

test("choosing a layer replaces the URL instead of adding history entries", async () => {
  const user = userEvent.setup();
  renderPage();
  const entries = window.history.length;

  await user.click(screen.getByRole("button", { name: "Components" }));
  expect(window.location.search).toBe("?xray=components");

  await user.click(screen.getByRole("button", { name: "Locale" }));
  expect(window.location.search).toBe("?xray=locale");

  await user.click(screen.getByRole("button", { name: "Off" }));
  expect(window.location.search).toBe("");
  expect(window.history.length).toBe(entries);
});

test("a shared link opens with its layer on", () => {
  window.history.replaceState(null, "", "/?xray=components");
  renderPage();

  expect(screen.getByRole("button", { name: "Components" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByText("<Hero />")).toBeInTheDocument();
});

test("an unknown layer in the link falls back to off", () => {
  window.history.replaceState(null, "", "/?xray=everything");
  renderPage();

  expect(screen.getByRole("button", { name: "Off" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.queryByText("<Hero />")).toBeNull();
});
