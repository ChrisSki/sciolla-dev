import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test } from "vitest";
import { DeployProvider } from "@/components/DeployArt/DeployProvider";
import { Hero } from "@/components/Hero/Hero";
import { SelectedWork } from "@/components/SelectedWork/SelectedWork";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import fixtures from "@/lib/content/fixtures.json";
import type { CaseStudy } from "@/lib/content/types";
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
        <SelectedWork caseStudies={fixtures.pages[0].caseStudies as CaseStudy[]} />
      </main>
      <DeployProvider hashes={["a3f9c21"]}>
        <SiteFooter settings={settings} />
      </DeployProvider>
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

test("with Tokens on, the token chips and every color swatch show; with it off, they're gone", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "Tokens" }));
  expect(screen.getByText(/^type\.display/)).toBeInTheDocument();
  expect(screen.getByText(/^space\.section/)).toBeInTheDocument();
  const swatches = within(screen.getByRole("list", { name: "Color tokens" }));
  // Every color.* and layer.* token that tokens.css defines, by its spec name.
  const defined = [
    ...readFileSync("app/tokens.css", "utf8").matchAll(/--((?:color|layer)-[\w-]+):/g),
  ].map(([, name]) => name.replace("-", "."));
  expect(swatches.getAllByRole("listitem").map((item) => item.textContent)).toEqual(
    defined,
  );

  await user.click(screen.getByRole("button", { name: "Off" }));
  expect(screen.queryByText(/^type\.display/)).toBeNull();
  expect(screen.queryByRole("list", { name: "Color tokens" })).toBeNull();
});

test("with Content on, the hero's CMS entry shows its content type and fields", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "Content" }));

  expect(screen.getByText("content type: pageHero")).toBeInTheDocument();
  expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
    "headline",
    "intro",
  ]);
  expect(screen.getAllByRole("definition").map((type) => type.textContent)).toEqual([
    "Short text",
    "Long text",
  ]);
});

test("with Content on, typing in the headline field changes the page headline; switching off keeps it", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "Content" }));
  const field = screen.getByRole("textbox", {
    name: "Headline (preview only, not saved)",
  });
  expect(field).toHaveValue(hero.headline);

  await user.clear(field);
  await user.type(field, "Hello from the CMS panel");
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Hello from the CMS panel",
  );

  await user.click(screen.getByRole("button", { name: "Off" }));
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Hello from the CMS panel",
  );
  // The page stays usable: the layer buttons still work.
  await user.click(screen.getByRole("button", { name: "Components" }));
  expect(screen.getByText("<Hero />")).toBeInTheDocument();
});

test("clearing the headline field keeps the CMS headline on the page", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "Content" }));
  await user.clear(
    screen.getByRole("textbox", { name: "Headline (preview only, not saved)" }),
  );

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    hero.headline,
  );
});

test("with Locale on, the headline is bracketed, accented and longer than the English", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "Locale" }));

  const heading = screen.getByRole("heading", { level: 1 });
  const text = heading.textContent ?? "";
  expect(text.startsWith("[") && text.endsWith("]")).toBe(true);
  expect(text).toMatch(/[åéîöü]/);
  expect(text.length).toBeGreaterThan(hero.headline.length * 1.3);
  expect(screen.getByText("locale: en-XA (pseudo) · +40% length")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Off" }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(hero.headline);
});

test("All turns on every layer at once", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "All" }));

  expect(screen.getByText("<Hero />")).toBeInTheDocument();
  expect(screen.getByRole("list", { name: "Color tokens" })).toBeInTheDocument();
  expect(
    screen.getByRole("textbox", { name: "Headline (preview only, not saved)" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/^\[/);
});

test("changing the layer is announced once, and a shared link loads silently", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/?xray=tokens");
  renderPage();

  const status = screen.getByRole("status");
  expect(status).toBeEmptyDOMElement();

  await user.click(screen.getByRole("button", { name: "Components" }));
  expect(status).toHaveTextContent("Components layer on");

  await user.click(screen.getByRole("button", { name: "All" }));
  expect(status).toHaveTextContent("All layers on");

  await user.click(screen.getByRole("button", { name: "Off" }));
  expect(status).toHaveTextContent("X-ray off");
  expect(screen.getAllByRole("status")).toHaveLength(1);
});
