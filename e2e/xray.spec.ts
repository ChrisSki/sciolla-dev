import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("a shared X-ray link opens with Components on and no console warnings", async ({
  page,
}) => {
  const problems: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warning") {
      problems.push(message.text());
    }
  });
  page.on("pageerror", (error) => problems.push(error.message));

  await page.goto("/?xray=components");

  await expect(page.getByRole("button", { name: "components" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.getByText("<Hero />")).toBeVisible();
  expect(problems).toEqual([]);
});

test("toggling layers updates the URL without adding Back steps", async ({
  page,
}) => {
  await page.goto("/");
  const entries = await page.evaluate(() => window.history.length);

  await page.getByRole("button", { name: "components" }).click();
  await expect(page).toHaveURL(/\?xray=components$/);
  await page.getByRole("button", { name: "Turn X-ray off" }).click();
  await expect(page).toHaveURL(/\/$/);

  expect(await page.evaluate(() => window.history.length)).toBe(entries);
  await expect(page.getByText("<Hero />")).toHaveCount(0);
});

const LAYERS = ["components", "tokens", "content", "locale"];

test("turning every layer on and off causes no layout shift", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  // Count shifts the way CLS does: a shift within 500ms of a click is
  // expected, because the visitor caused it.
  await page.evaluate(() => {
    const w = window as Window & { __cls?: number };
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
      })[]) {
        if (!entry.hadRecentInput) w.__cls! += entry.value;
      }
    }).observe({ type: "layout-shift" });
  });

  for (const layer of LAYERS) {
    await page.locator(`h1 [data-layer="${layer}"]`).click();
    await page.waitForTimeout(200);
    await page.getByRole("button", { name: "Turn X-ray off" }).click();
    await page.waitForTimeout(200);
  }

  expect(await page.evaluate(() => (window as Window & { __cls?: number }).__cls)).toBe(0);
});

test("at 390px wide there's no horizontal scroll with any layer on", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  for (const layer of ["off", ...LAYERS, "all"]) {
    await page.goto(`/?xray=${layer}`);
    if (layer !== "off") {
      await expect(page.getByRole("button", { name: "Turn X-ray off" })).toBeVisible();
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, `${layer} layer`).toBe(0);
  }
});

test("no duplicate IDs with every layer on", async ({ page }) => {
  await page.goto("/?xray=all");
  await expect(page.getByText("<Hero />")).toBeVisible();

  const ids = await page.evaluate(() =>
    [...document.querySelectorAll("[id]")].map((element) => element.id),
  );
  expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
});

for (const layer of ["off", "all"]) {
  test(`axe finds no accessibility violations with X-ray ${layer}`, async ({
    page,
  }) => {
    await page.goto(layer === "off" ? "/" : `/?xray=${layer}`);
    if (layer === "all") await expect(page.getByText("<Hero />")).toBeVisible();
    // Scan the settled page, not a marker halfway through its fade-in.
    await page.evaluate(() =>
      Promise.all(document.getAnimations().map((animation) => animation.finished)),
    );

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}
