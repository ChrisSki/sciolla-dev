import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import fixtures from "../lib/content/fixtures.json" with { type: "json" };

const hootsuite = fixtures.caseStudyPages[0];

test("the case study loads without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/work/hootsuite");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(hootsuite.title);
  expect(errors).toEqual([]);
});

for (const section of hootsuite.sections) {
  test(`/work/hootsuite#${section.anchor} lands on "${section.heading}"`, async ({
    page,
  }) => {
    await page.goto(`/work/hootsuite#${section.anchor}`);

    await expect(
      page.getByRole("heading", { level: 2, name: section.heading }),
    ).toBeInViewport();
  });
}

test("a homepage card opens its section on the case study page", async ({ page }) => {
  const card = fixtures.pages[0].caseStudies[1];
  const section = hootsuite.sections.find((s) => s.anchor === card.anchor)!;

  await page.goto("/");
  await page.getByRole("link", { name: card.title }).click();

  await expect(page).toHaveURL(`/work/hootsuite#${card.anchor}`);
  await expect(
    page.getByRole("heading", { level: 2, name: section.heading }),
  ).toBeInViewport();
});

test("the contents list jumps to a section, and the back link returns to the cards", async ({
  page,
}) => {
  await page.goto("/work/hootsuite");
  const contents = page.getByRole("navigation", { name: "Contents" });

  await contents.getByRole("link", { name: "Localization" }).click();
  await expect(
    page.getByRole("heading", { level: 2, name: "Localization" }),
  ).toBeInViewport();

  await page.getByRole("link", { name: "Back to selected work" }).click();
  await expect(page).toHaveURL("/#work");
  await expect(page.getByRole("heading", { name: "Selected work" })).toBeInViewport();
});

test("the contents list marks the section being read, scrolling down and back up", async ({
  page,
}) => {
  await page.goto("/work/hootsuite");
  const current = page
    .getByRole("navigation", { name: "Contents" })
    .locator("[aria-current]");
  // Above the first section, the first one is up next.
  await expect(current).toHaveText([hootsuite.sections[0].heading]);

  const downAndBack = [...hootsuite.sections, ...hootsuite.sections.slice(0, -1).reverse()];
  for (const section of downAndBack) {
    await page
      .getByRole("heading", { level: 2, name: section.heading })
      .evaluate((heading) => heading.scrollIntoView({ block: "start" }));
    await expect(current).toHaveText([section.heading]);
  }
});

test("on a wide screen the contents list stays on screen while reading", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work/hootsuite");

  await page
    .getByRole("heading", { level: 2, name: "Localization" })
    .evaluate((heading) => heading.scrollIntoView({ block: "start" }));
  await expect(
    page.getByRole("navigation", { name: "Contents" }).getByRole("link", { name: "Localization" }),
  ).toBeInViewport();
});

test("each contents link marks its own section, even the short last one", async ({
  page,
}) => {
  await page.goto("/work/hootsuite");
  const contents = page.getByRole("navigation", { name: "Contents" });

  // Last to first: every jump skips past sections or lands from below.
  for (const section of hootsuite.sections.toReversed()) {
    await contents.getByRole("link", { name: section.heading }).click();
    await expect(contents.locator("[aria-current]")).toHaveText([section.heading]);
  }
});

test("jumping straight to the end of the page marks the last section", async ({ page }) => {
  // Short enough that the last section ends up entirely above the window.
  await page.setViewportSize({ width: 1280, height: 400 });
  await page.goto("/work/hootsuite");
  await page.keyboard.press("End");

  await expect(
    page.getByRole("navigation", { name: "Contents" }).locator("[aria-current]"),
  ).toHaveText([hootsuite.sections.at(-1)!.heading]);
});

test("opening a link to a section marks it in the contents list", async ({ page }) => {
  const section = hootsuite.sections.at(-1)!;
  await page.goto(`/work/hootsuite#${section.anchor}`);

  await expect(
    page.getByRole("navigation", { name: "Contents" }).locator("[aria-current]"),
  ).toHaveText([section.heading]);
});

test("every diagram has a text alternative", async ({ page }) => {
  await page.goto("/work/hootsuite");

  const withDiagram = hootsuite.sections.filter((s) => s.diagram);
  const images = page.getByRole("img");
  await expect(images).toHaveCount(withDiagram.length);
  for (const image of await images.all()) {
    await expect(image).toHaveAccessibleName(/\S/);
    await expect(image).toHaveAccessibleDescription(/\S/);
  }
});

test("at 390px wide there's no horizontal scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/work/hootsuite?xray=all");
  await expect(page.getByText("<CaseStudyHeader />")).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBe(0);
});

test("a code snippet on the page reads as written, in more than one color", async ({ page }) => {
  await page.goto("/work/hootsuite");
  const snippet = page.getByRole("group", { name: "Code example" }).first();

  await expect(snippet).toHaveText(/^\/\/ Nope\s+styled\.button<\{ active: boolean \}>``;/);
  const colors = await snippet
    .locator("span[style]")
    .evaluateAll((spans) => new Set(spans.map((span) => getComputedStyle(span).color)).size);
  expect(colors).toBeGreaterThan(2);
});

test("on a phone, a long line of code scrolls inside its own block with the keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/work/hootsuite");
  const snippet = page.getByRole("group", { name: "Code example" }).last();

  await snippet.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => snippet.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
});

test("X-ray left on from the homepage can be turned off on the case study", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "components" }).click();
  await page.getByRole("link", { name: fixtures.pages[0].caseStudies[1].title }).click();
  await expect(page.getByText("<CaseStudyHeader />")).toBeVisible();

  await page.getByRole("button", { name: "Turn X-ray off" }).click();
  await expect(page.getByText("<CaseStudyHeader />")).toHaveCount(0);
});

for (const layer of ["off", "all"]) {
  test(`axe finds no accessibility violations on the case study with X-ray ${layer}`, async ({
    page,
  }) => {
    await page.goto(
      layer === "off" ? "/work/hootsuite" : `/work/hootsuite?xray=${layer}`,
    );
    if (layer === "all") {
      await expect(page.getByText("<CaseStudyHeader />")).toBeVisible();
    }
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((animation) => animation.finished)),
    );

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test("with every layer on, no id is used twice", async ({ page }) => {
  await page.goto("/work/hootsuite?xray=all");
  await expect(page.getByText("<CaseStudyHeader />")).toBeVisible();

  const duplicates = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
    return ids.filter((id, i) => ids.indexOf(id) !== i);
  });
  expect(duplicates).toEqual([]);
});
