import { expect, test } from "@playwright/test";

test("the design-to-live slider works by keyboard", async ({ page }) => {
  await page.goto("/");
  const lab = page.getByRole("region", { name: "Lab" });
  const slider = lab.getByRole("slider", { name: "comp to live" });
  // The wireframe is aria-hidden; its clip is what the slider controls.
  const wireframe = lab.locator('[aria-hidden="true"]').first();

  await expect(slider).toHaveValue("50");
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(slider).toHaveValue("52");
  await expect(wireframe).toHaveCSS("clip-path", "inset(0px 48% 0px 0px)");

  await page.keyboard.press("Home");
  await expect(slider).toHaveValue("0");
  await expect(wireframe).toHaveCSS("clip-path", "inset(0px 100% 0px 0px)");
});

test("submitting the demo signup form doesn't leave the page", async ({ page }) => {
  await page.goto("/");
  const lab = page.getByRole("region", { name: "Lab" });

  await lab.getByRole("textbox", { name: "Email" }).fill("me@example.com");
  await lab.getByRole("button", { name: "Subscribe" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(lab.getByRole("textbox", { name: "Email" })).toHaveValue("me@example.com");
});

test("the locale cards wrap without overflowing at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const lab = page.getByRole("region", { name: "Lab" });
  const tile = lab.getByRole("article").filter({ hasText: "Locale stress test" });
  const cards = tile.getByRole("listitem");

  await expect(cards).toHaveCount(4);
  const tileBox = await tile.boundingBox();
  for (const card of await cards.all()) {
    const box = await card.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(tileBox!.x);
    expect(box!.x + box!.width).toBeLessThanOrEqual(tileBox!.x + tileBox!.width);
    // Nothing inside a card spills past its edge.
    expect(await card.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
});
