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
