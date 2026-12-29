import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, test, vi } from "vitest";
import { DeployProvider } from "@/components/DeployArt/DeployProvider";
import { Hero } from "@/components/Hero/Hero";
import { SelectedWork } from "@/components/SelectedWork/SelectedWork";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import fixtures from "@/lib/content/fixtures.json";
import { clientMessages } from "@/lib/i18n";
import { MessagesProvider } from "@/lib/i18n/MessagesProvider";
import type { CaseStudy, PageHero } from "@/lib/content/types";
import { XrayOffButton } from "./XrayOffButton";
import { XrayProvider } from "./XrayProvider";

const hero = fixtures.pages[0].hero as PageHero;

const settings = {
  name: "Chris Sciolla",
  email: "hello@example.com",
  githubUrl: "https://github.com/example",
  linkedinUrl: "https://www.linkedin.com/in/example",
  repoUrl: "https://github.com/example/site",
  navWork: "Work",
  navLab: "Under the hood",
  navBuildLog: "Build log",
  navAbout: "About",
  navContact: "Contact",
  footerHeadline: "Let’s build something.",
};

const TAGS = ["<SiteNav />", "<Hero />", "<SiteFooter />"];

function renderPage() {
  return render(
    <MessagesProvider messages={clientMessages("en")}>
      <XrayProvider>
        <XrayOffButton />
        <SiteNav locale="en" settings={settings} />
        <main>
          <Hero locale="en" hero={hero} />
          <SelectedWork
            locale="en"
            title="Selected work"
            caseStudies={fixtures.pages[0].caseStudies as CaseStudy[]}
          />
        </main>
        <DeployProvider hashes={["a3f9c21"]}>
          <SiteFooter locale="en" settings={settings} />
        </DeployProvider>
      </XrayProvider>
    </MessagesProvider>,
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

test("turning X-ray off with the headline scrolled away moves focus to the section being read", async () => {
  const user = userEvent.setup();
  renderPage();
  await user.click(screen.getByRole("button", { name: "tokens" }));

  // jsdom has no layout: place the hero above the window and the work in it.
  const place = (element: Element, top: number, bottom: number) =>
    vi.spyOn(element, "getBoundingClientRect").mockReturnValue(new DOMRect(0, top, 100, bottom - top));
  const work = screen.getByRole("region", { name: "Selected work" });
  place(screen.getByRole("button", { name: "tokens" }), -600, -540);
  place(work.previousElementSibling!, -700, -100);
  place(work, -100, 900);

  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  expect(work).toHaveFocus();

  await user.tab();
  expect(work).not.toHaveAttribute("tabindex");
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

test("with Tokens on, the token chips show; with it off, they're gone", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "tokens" }));
  expect(screen.getByText(/^type\.statement/)).toBeInTheDocument();
  expect(screen.getByText(/^space\.section/)).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  expect(screen.queryByText(/^type\.statement/)).toBeNull();
  expect(screen.queryByText(/^space\.section/)).toBeNull();
});

test("with Content on, the hero and the cards are tagged with their CMS fields; with it off, they're not", async () => {
  const user = userEvent.setup();
  renderPage();

  await user.click(screen.getByRole("button", { name: "content models" }));
  expect(screen.getByText("headline · string")).toBeInTheDocument();
  // The paragraph under the headline shows the skill's proof now, not the intro.
  expect(screen.getByText("skills[].proof · text")).toBeInTheDocument();
  expect(screen.getAllByText("result · text")).toHaveLength(3);
  expect(screen.queryByRole("textbox")).toBeNull();

  await user.click(screen.getByRole("button", { name: "Turn X-ray off" }));
  expect(screen.queryByText("headline · string")).toBeNull();
  expect(screen.queryByText("result · text")).toBeNull();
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
  expect(screen.getByText(/^type\.statement/)).toBeInTheDocument();
  expect(screen.getByText("intro · text")).toBeInTheDocument();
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
