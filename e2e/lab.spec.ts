import { expect, test, type Locator, type Page } from "@playwright/test";

test("the design-to-live slider works by keyboard", async ({ page }) => {
  await page.goto("/");
  const lab = page.getByRole("region", { name: "Under the hood" });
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
  const lab = page.getByRole("region", { name: "Under the hood" });

  await lab.getByRole("textbox", { name: "Email" }).fill("me@example.com");
  await lab.getByRole("button", { name: "Subscribe" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(lab.getByRole("textbox", { name: "Email" })).toHaveValue("me@example.com");
});

test("the locale cards wrap without overflowing at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const lab = page.getByRole("region", { name: "Under the hood" });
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

test("the blast radius opens on the design tokens, and pressing a block follows that file", async ({ page }) => {
  await page.goto("/");
  const tile = page.getByRole("article").filter({ hasText: "Visualized site architecture" });
  await expect(tile).toContainText(/Change tokens\.css and it can reach \d+ other files/);

  const fill = (path: string) =>
    tile.getByTitle(path, { exact: true }).evaluate((el) => getComputedStyle(el).backgroundColor);
  const untouched = await fill("next.config.ts");
  expect(await fill("components/Hero/Hero.module.css")).not.toBe(untouched);

  await tile.getByTitle("components/DeployReplay/scene.ts", { exact: true }).click();
  await expect(tile).toContainText(/Change scene\.ts and it can reach \d+ other files/);
  // The wave reaches the replay, and leaves the hero's styles alone.
  await expect
    .poll(() => fill("components/DeployReplay/DeployReplay.tsx"))
    .not.toBe(untouched);
  expect(await fill("components/Hero/Hero.module.css")).toBe(untouched);
});

test("on a phone, the blast radius shows two types to a row, filling the width", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const map = page.getByRole("img", { name: /repo's files by type/ });
  const box = async (label: string) => (await map.getByText(label).locator("..").boundingBox())!;
  const [components, tests, logic, styles] = await Promise.all(
    ["Components", "Tests", "Logic", "Styles"].map(box),
  );
  const { x, width } = (await map.boundingBox())!;

  expect(tests.y).toBe(components.y);
  expect(logic.y).toBeGreaterThan(components.y);
  expect(styles.y).toBe(logic.y);
  expect(tests.x + tests.width).toBeCloseTo(x + width, 0);
  expect(styles.x + styles.width).toBeCloseTo(x + width, 0);
});

test("the blast radius examples work by keyboard", async ({ page }) => {
  await page.goto("/");
  const tile = page.getByRole("article").filter({ hasText: "Visualized site architecture" });

  await tile.getByRole("button", { name: "Section.tsx" }).focus();
  await page.keyboard.press("Enter");
  await expect(tile).toContainText("Change Section.tsx");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(tile).toContainText("Change scene.ts");
});

/** What a visitor uses in the deploy replay. */
function deployReplay(page: Page) {
  const tile = page.getByRole("article").filter({ hasText: "Replay a deploy" });
  return {
    tile,
    button: tile.getByRole("button"),
    timeline: tile.getByRole("slider", { name: "Deploy timeline" }),
    picture: tile.getByRole("img"),
  };
}

/** Opens the homepage on a clock the test controls, with the site's font loaded. */
async function openWithClock(page: Page) {
  await page.clock.install();
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
}

const pixels = (picture: Locator) =>
  picture.evaluate((canvas) => (canvas as HTMLCanvasElement).toDataURL());

/** Whether the picture looks the way it did, allowing for rounding in edge pixels. */
const looksLike = (picture: Locator, before: string) =>
  picture.evaluate(async (el, url) => {
    const canvas = el as HTMLCanvasElement;
    const image = new Image();
    image.src = url;
    await image.decode();
    const old = new OffscreenCanvas(canvas.width, canvas.height).getContext("2d")!;
    old.drawImage(image, 0, 0);
    const read = (context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) =>
      context.getImageData(0, 0, canvas.width, canvas.height).data;
    const [a, b] = [read(old), read(canvas.getContext("2d")!)];
    return a.every((value, i) => Math.abs(value - b[i]) <= 24);
  }, before);

test("one press ships a version, and the next press starts over", async ({ page }) => {
  // A production build reports hydration mismatches as minified React errors
  // (#418, #423, #425) without the word "hydration", so any error fails.
  const problems: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") problems.push(msg.text());
  });
  page.on("pageerror", (error) => problems.push(error.message));

  await openWithClock(page);
  const { tile, button, picture } = deployReplay(page);
  await expect(tile).toContainText("0.0 s");
  const before = await pixels(picture);

  await button.click();
  await expect(button).toHaveText("Pause");
  await expect(tile).toContainText("101 source files");

  await page.clock.runFor(16_000);
  await expect(tile).toContainText("Zero downtime");
  await expect(tile).toContainText("16.4 s");
  await expect(button).toHaveText("Ship it");
  // The new version now stands where the old one did.
  expect(await looksLike(picture, before)).toBe(true);

  await button.click();
  await expect(button).toHaveText("Pause");
  await expect(tile).toContainText("101 source files");
  expect(problems).toEqual([]);
});

test("on a touchscreen, a tap ships and another pauses", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await openWithClock(page);
  const { button } = deployReplay(page);

  await button.tap();
  await expect(button).toHaveText("Pause");
  await button.tap();
  await expect(button).toHaveText("Play");
  await context.close();
});

test("the replay pauses, scrubs by keyboard and plays on from there", async ({ page }) => {
  await openWithClock(page);
  const { tile, button, timeline } = deployReplay(page);
  await button.click();
  await page.clock.runFor(1000);
  await button.click();
  await expect(button).toHaveText("Play");

  await timeline.focus();
  await page.keyboard.press("End");
  await expect(timeline).toHaveAttribute("aria-valuetext", "Live");
  await expect(tile).toContainText("16.4 s");
  await page.keyboard.press("PageDown");
  await page.keyboard.press("PageDown");
  await expect(timeline).toHaveAttribute("aria-valuetext", "Upload");
  await expect(tile).toContainText("The new version uploads while the old one stays live.");

  await button.click();
  await page.clock.runFor(6000);
  await expect(tile).toContainText("Zero downtime");
});

test("with reduced motion, each stage is a still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openWithClock(page);
  const { tile, button, timeline, picture } = deployReplay(page);
  await expect(button).toHaveText("Ship it");

  await button.click();
  await expect(button).toHaveText("Pause");
  await button.click();
  // Two moments within the type check, where the full version has a moving scan.
  await timeline.fill("350");
  const still = await pixels(picture);
  await timeline.fill("420");
  await expect(timeline).toHaveAttribute("aria-valuetext", "Type check");
  expect(await looksLike(picture, still)).toBe(true);

  await button.click();
  await page.clock.runFor(12_000);
  await expect(tile).toContainText("Zero downtime");
});

test("the Lab leads with two full-width tiles, and stacks every tile on phones", async ({ page }) => {
  const boxes = async () => {
    const tiles = page.getByRole("region", { name: "Under the hood" }).getByRole("article");
    await expect(tiles).toHaveCount(4);
    return Promise.all((await tiles.all()).map(async (tile) => (await tile.boundingBox())!));
  };

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const [replay, chart, slider, locale] = await boxes();
  expect(chart.y).toBeGreaterThan(replay.y);
  expect(slider.y).toBeGreaterThan(chart.y);
  expect(locale.y).toBe(slider.y);
  expect(replay.width).toBeGreaterThan(slider.width * 1.9);
  expect(chart.width).toBe(replay.width);

  await page.setViewportSize({ width: 360, height: 800 });
  const stacked = (await boxes()).map((box) => box.y);
  expect(stacked).toEqual([...stacked].sort((x, y) => x - y));
  expect(new Set(stacked).size).toBe(4);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
  ).toBe(true);
});
