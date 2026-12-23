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
import type { CaseStudy, PageHero } from "@/lib/content/types";
import { XrayProvider } from "./XrayProvider";

const hero = fixtures.pages[0].hero as PageHero;

const settings = {
  name: "Chris Sciolla",
  email: "hello@example.com",
  githubUrl: "https://github.com/example",
  linkedinUrl: "https://www.linkedin.com/in/example",
  repoUrl: "https://github.com/example/site",
  footerHeadline: "Let’s build something.",
};

const TAGS = ["<SiteNav />", "<Hero />", "<SiteFooter />"];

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

function skillButtons() {
  return within(screen.getByRole("heading", { level: 1 })).getAllByRole("button");
}

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

test("each skill in the headline is a button, none pressed by default", () => {
  renderPage();

  expect(skillButtons().map((button) => button.textContent)).toEqual([
    "components",
    "tokens",
    "content models",
    "localization",
  ]);
  for (const button of skillButtons()) {
    expect(button).toHaveAttribute("aria-pressed", "false");
  }
  expect(screen.queryByRole("button", { name: "Turn X-ray off" })).toBeNull();
});

test("pressing a skill presses only that one and shows its proof; pressing it again brings the intro back", async () => {
  const user = userEvent.setup();
  renderPage();

  for (const { phrase, proof } of hero.skills.filter((s) => s.layer !== "locale")) {
    await user.click(screen.getByRole("button", { name: phrase }));
    const pressed = skillButtons().filter(
      (button) => button.getAttribute("aria-pressed") === "true",
    );
    expect(pressed.map((button) => button.textContent)).toEqual([phrase]);
    expect(screen.getByRole("status")).toHaveTextContent(proof);
    expect(screen.getAllByText(proof, { exact: false })).toHaveLength(2);
    expect(screen.queryByText(hero.intro)).toBeNull();
  }

  await user.click(screen.getByRole("button", { name: "content models" }));
  expect(screen.getByText(hero.intro)).toBeVisible();
});

test("turning X-ray off puts focus back on the skill that was on", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "tokens" }));
  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));

  expect(screen.getByRole("button", { name: "tokens" })).toHaveFocus();
  expect(screen.getByRole("button", { name: "tokens" })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});

test("with Components on, each section shows its tag; with it off, no tags are in the page", async () => {
  const user = userEvent.setup();
  renderPage();

  for (const tag of TAGS) expect(screen.queryByText(tag)).toBeNull();

  await user.click(screen.getByRole("button", { name: "components" }));
  for (const tag of TAGS) expect(screen.getByText(tag)).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  for (const tag of TAGS) expect(screen.queryByText(tag)).toBeNull();
});

test("another layer doesn't show component tags", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "tokens" }));
  expect(screen.queryByText("<Hero />")).toBeNull();
});

test("choosing a layer replaces the URL instead of adding history entries", async () => {
  const user = userEvent.setup();
  renderPage();
  const entries = window.history.length;

  await user.click(screen.getByRole("button", { name: "components" }));
  expect(window.location.search).toBe("?xray=components");

  await user.click(screen.getByRole("button", { name: "localization" }));
  expect(window.location.search).toBe("?xray=locale");

  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  expect(window.location.search).toBe("");
  expect(window.history.length).toBe(entries);
});

test("a shared link opens with its layer on", () => {
  window.history.replaceState(null, "", "/?xray=components");
  renderPage();

  expect(screen.getByRole("button", { name: "components" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByText("<Hero />")).toBeInTheDocument();
});

test("an unknown layer in the link falls back to off", () => {
  window.history.replaceState(null, "", "/?xray=everything");
  renderPage();

  expect(screen.queryByRole("button", { name: "Turn X-ray off" })).toBeNull();
  expect(screen.queryByText("<Hero />")).toBeNull();
});

test("with Tokens on, the token chips and every color swatch show; with it off, they're gone", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "tokens" }));
  expect(screen.getByText(/^type\.statement/)).toBeInTheDocument();
  expect(screen.getByText(/^space\.section/)).toBeInTheDocument();
  const swatches = within(screen.getByRole("list", { name: "Color tokens" }));
  // Every color.* and layer.* token that tokens.css defines, by its spec name.
  const defined = [
    ...readFileSync("app/tokens.css", "utf8").matchAll(/--((?:color|layer)-[\w-]+):/g),
  ].map(([, name]) => name.replace("-", "."));
  expect(swatches.getAllByRole("listitem").map((item) => item.textContent)).toEqual(
    defined,
  );

  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  expect(screen.queryByText(/^type\.statement/)).toBeNull();
  expect(screen.queryByRole("list", { name: "Color tokens" })).toBeNull();
});

test("with Content on, the hero's CMS entry shows its schema type and fields", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "content models" }));

  expect(screen.getByText("schema type: pageHero")).toBeInTheDocument();
  expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual([
    "headline",
    "intro",
    "skills",
  ]);
  expect(screen.getAllByRole("definition").map((type) => type.textContent)).toEqual([
    "string",
    "text",
    "array",
  ]);
});

test("with Content on, typing in the headline field changes the page headline; switching off restores the skills", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "content models" }));
  const field = screen.getByRole("textbox", {
    name: "Headline (preview only, not saved)",
  });
  expect(field).toHaveValue(hero.headline);

  await user.clear(field);
  await user.type(field, "Hello from the CMS panel");
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Hello from the CMS panel",
  );

  // The edit has no skills left in it, so this is the way back.
  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(hero.headline);
  await user.click(screen.getByRole("button", { name: "components" }));
  expect(screen.getByText("<Hero />")).toBeInTheDocument();
});

test("clearing the headline field keeps the CMS headline on the page", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "content models" }));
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

  await user.click(screen.getByRole("button", { name: "localization" }));

  const heading = screen.getByRole("heading", { level: 1 });
  const text = heading.textContent ?? "";
  expect(text.startsWith("[") && text.endsWith("]")).toBe(true);
  expect(text).toMatch(/[åéîöü]/);
  expect(text.length).toBeGreaterThan(hero.headline.length * 1.3);
  expect(skillButtons().map((button) => button.textContent)).toEqual([
    "çöɱþöñéñţš",
    "ţöķéñš",
    "çöñţéñţ ɱöðéļš",
    "ļöçåļîžåţîöñ",
  ]);
  expect(screen.getByText("locale: en-XA (pseudo) · +40% length")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(hero.headline);
});

test("an ?xray=all link turns on every layer at once, and can be turned off", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/?xray=all");
  renderPage();

  expect(screen.getByText("<Hero />")).toBeInTheDocument();
  expect(screen.getByRole("list", { name: "Color tokens" })).toBeInTheDocument();
  expect(
    screen.getByRole("textbox", { name: "Headline (preview only, not saved)" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/^\[/);

  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  expect(screen.queryByText("<Hero />")).toBeNull();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(hero.headline);
});

test("changing the layer is announced once, and a shared link loads silently", async () => {
  const user = userEvent.setup();
  window.history.replaceState(null, "", "/?xray=tokens");
  renderPage();

  const status = screen.getByRole("status");
  expect(status).toBeEmptyDOMElement();

  await user.click(screen.getByRole("button", { name: "components" }));
  expect(status).toHaveTextContent("Components layer on");

  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  expect(status).toHaveTextContent("X-ray off");
  expect(screen.getAllByRole("status")).toHaveLength(1);
});
