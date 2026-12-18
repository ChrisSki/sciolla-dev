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

test("the deploy art hydrates cleanly, and Next deploy moves the tile and footer together", async ({ page }) => {
  // A production build reports hydration mismatches as minified React errors
  // (#418, #423, #425) without the word "hydration", so any error fails.
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(msg.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));

  await page.goto("/");
  const tile = page.getByRole("article").filter({ hasText: "Deploy art" });
  const footer = page.getByRole("contentinfo");
  const commit = tile.getByText(/^commit [0-9a-f]{7}$/);

  const first = (await commit.textContent())!.slice(-7);
  await expect(footer).toContainText(`deploy ${first}`);

  await tile.getByRole("button", { name: "Next deploy" }).click();
  // On a repo with one commit there's nothing to move to; this repo has more.
  await expect(commit).not.toHaveText(`commit ${first}`);
  const second = (await commit.textContent())!.slice(-7);
  await expect(footer).toContainText(`deploy ${second}`);

  expect(problems).toEqual([]);
});

test("the Lab sets its four tiles two per row on desktop and stacks them on phones", async ({ page }) => {
  const tops = async () => {
    const tiles = page.getByRole("region", { name: "Lab" }).getByRole("article");
    await expect(tiles).toHaveCount(4);
    return Promise.all((await tiles.all()).map(async (tile) => (await tile.boundingBox())!.y));
  };

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const [a, b, c, d] = await tops();
  expect(b).toBe(a);
  expect(d).toBe(c);
  expect(c).toBeGreaterThan(a);

  await page.setViewportSize({ width: 390, height: 844 });
  const stacked = await tops();
  expect(stacked).toEqual([...stacked].sort((x, y) => x - y));
  expect(new Set(stacked).size).toBe(4);
});
