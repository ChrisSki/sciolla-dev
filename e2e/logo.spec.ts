import { expect, test, type Page } from "@playwright/test";

const logo = (page: Page) =>
  page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Chris Sciolla" });
const shape = (page: Page) => logo(page).locator("path").first().getAttribute("d");

/** Whether the blob changes shape over a few frames. */
async function isMoving(page: Page) {
  const before = await shape(page);
  await page.waitForTimeout(150);
  return (await shape(page)) !== before;
}

test("the logo moves on load, settles within 5 seconds, and wakes when the pointer comes near", async ({
  page,
}) => {
  await page.goto("/");
  await expect.poll(() => isMoving(page)).toBe(true);
  await page.waitForTimeout(5000);
  expect(await isMoving(page)).toBe(false);

  const box = (await logo(page).boundingBox())!;
  await page.mouse.move(box.x + box.width + 300, box.y + 200);
  expect(await isMoving(page)).toBe(false);
  await page.mouse.move(box.x + box.width + 15, box.y + box.height / 2);
  expect(await isMoving(page)).toBe(true);

  // It settles again under a pointer that's just resting there.
  await page.waitForTimeout(5000);
  expect(await isMoving(page)).toBe(false);
});

test("pressing the logo on a case study goes home", async ({ page }) => {
  await page.goto("/work/hootsuite");
  await logo(page).click();
  await expect(page).toHaveURL("/");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the logo stays still, even under the pointer", async ({ page }) => {
    await page.goto("/");
    const still = await shape(page);
    await logo(page).hover();
    await page.waitForTimeout(300);
    expect(await shape(page)).toBe(still);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the logo is still drawn", async ({ page }) => {
    await page.goto("/");
    await expect(logo(page).locator("path").first()).toBeVisible();
  });
});
