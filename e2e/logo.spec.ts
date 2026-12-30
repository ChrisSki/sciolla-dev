import { expect, test, type Page } from "@playwright/test";

const nav = (page: Page) => page.getByRole("navigation").first();
const logo = (page: Page) => nav(page).getByRole("link", { name: "Chris Sciolla" });
const picture = (page: Page) => logo(page).locator("svg").innerHTML();

/** How far the plane's nose is from the banner's loose end, in pixels. */
const length = (page: Page) =>
  logo(page).evaluate((link) => {
    const parts = [...link.querySelectorAll("path:not(clipPath *), g")]
      .map((part) => part.getBoundingClientRect())
      .filter((box) => box.width > 0);
    return Math.max(...parts.map((box) => box.right)) - Math.min(...parts.map((box) => box.left));
  });
/** About 78px with only the initials on the banner, and 164px with the full name. */
const isUnfolded = async (page: Page) => (await length(page)) > 150;
const isFolded = async (page: Page) => (await length(page)) < 90;

const plane = (page: Page) => logo(page).locator("svg > g");

async function isMoving(page: Page) {
  const before = await picture(page);
  await page.waitForTimeout(150);
  return (await picture(page)) !== before;
}

/** The logo plays when the page loads, so wait until it's done. */
async function openAndSettle(page: Page, path = "/") {
  await page.goto(path);
  await expect.poll(() => isMoving(page)).toBe(true);
  await page.waitForTimeout(5000);
  expect(await isMoving(page)).toBe(false);
}

test("the name comes out on load, folds away, and everything is still within 5 seconds", async ({
  page,
}) => {
  await page.goto("/");
  await expect.poll(() => isUnfolded(page)).toBe(true);
  await page.waitForTimeout(5000);
  expect(await isFolded(page)).toBe(true);
  expect(await isMoving(page)).toBe(false);
});

test("hovering brings the name out for as long as the pointer stays", async ({ page }) => {
  await openAndSettle(page);

  await logo(page).hover();
  await expect.poll(() => isUnfolded(page)).toBe(true);
  // Sliding along to the plane at the far end keeps it out.
  const box = (await logo(page).boundingBox())!;
  await page.mouse.move(box.x + box.width - 5, box.y + box.height / 2, { steps: 10 });
  await page.waitForTimeout(5000);
  expect(await isUnfolded(page)).toBe(true);
  expect(await isMoving(page)).toBe(false);

  await page.mouse.move(box.x + 400, box.y + 400);
  await expect.poll(() => isFolded(page)).toBe(true);
});

test("tabbing to the logo brings the name out, and tabbing on folds it away", async ({ page }) => {
  await openAndSettle(page);

  await nav(page).getByRole("link", { name: "Work" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(logo(page)).toBeFocused();
  await expect.poll(() => isUnfolded(page)).toBe(true);
  await page.keyboard.press("Tab");
  await expect.poll(() => isFolded(page)).toBe(true);
});

test("clicking the logo on the homepage drops the banner, and the plane comes back for it", async ({
  page,
}) => {
  await openAndSettle(page);
  await logo(page).click();
  await expect(plane(page)).toBeHidden();
  await expect(page).toHaveURL("/");
  // The name stays for as long as the pointer does.
  await page.waitForTimeout(3000);
  await expect(plane(page)).toBeHidden();

  await page.mouse.move(600, 500);
  await expect(plane(page)).toBeVisible();
  await expect.poll(() => isFolded(page)).toBe(true);
});

test("clicking the logo on a case study goes home, and the drop carries on there", async ({
  page,
}) => {
  await page.goto("/work/hootsuite");
  await page.waitForTimeout(1000);
  await logo(page).click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(plane(page)).toBeHidden();
  await page.mouse.move(600, 500);
  await expect(plane(page)).toBeVisible();
  await expect.poll(() => isFolded(page)).toBe(true);

  // It was only for that trip: going back and home by other means plays the usual show.
  await page.goBack();
  await expect(page).toHaveURL(/hootsuite/);
  await expect.poll(() => isUnfolded(page)).toBe(true);
  await expect(plane(page)).toBeVisible();
});

test("opening the logo's link in a new tab leaves the banner alone", async ({ page }) => {
  await page.goto("/work/hootsuite");
  await logo(page).click({ modifiers: ["ControlOrMeta"] });
  await page.waitForTimeout(1500);
  await expect(page).toHaveURL(/hootsuite/);
  await expect(plane(page)).toBeVisible();
});

test.describe("on a touch screen", () => {
  test.use({ hasTouch: true, viewport: { width: 375, height: 800 } });

  test("a tap on the homepage drops the banner, and the plane comes back by itself", async ({
    page,
  }) => {
    await openAndSettle(page);
    await logo(page).tap();
    await expect(plane(page)).toBeHidden();
    await expect(plane(page)).toBeVisible();
    await expect.poll(() => isFolded(page)).toBe(true);
  });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the logo stays still on load, and the name appears without sliding out", async ({ page }) => {
    await page.goto("/");
    expect(await isFolded(page)).toBe(true);
    expect(await isMoving(page)).toBe(false);

    await logo(page).hover();
    await expect.poll(() => isUnfolded(page)).toBe(true);
    expect(await isMoving(page)).toBe(false);
    await page.mouse.move(600, 500);
    await expect.poll(() => isFolded(page)).toBe(true);
  });

  // The fixtures only have English labels, so the live site's translations go in by hand.
  const LABELS = {
    "/": ["Work", "Under the hood", "Build log", "About", "Contact"],
    "/it": ["Progetti", "Dietro le quinte", "Build log", "Chi sono", "Contatti"],
    "/de": ["Projekte", "Unter der Haube", "Build-Log", "Über mich", "Kontakt"],
  };
  for (const [path, labels] of Object.entries(LABELS)) {
    for (const width of [320, 375, 767, 768, 820, 821, 1280]) {
      test(`the full name has room beside the links on ${path} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(path);
        const sections = nav(page).getByRole("list").first().getByRole("link");
        await expect(sections).toHaveCount(labels.length);
        await sections.evaluateAll((links, names) => {
          links.forEach((link, i) => (link.textContent = names[i]));
        }, labels);
        const spots = () =>
          nav(page).evaluate((el) =>
            [...el.querySelectorAll("ul a, button")]
              .filter((item) => item.checkVisibility())
              .map((item) => item.getBoundingClientRect())
              .map(({ x, y }) => [Math.round(x), Math.round(y)]),
          );
        const before = await spots();
        await logo(page).hover();
        await expect.poll(() => isUnfolded(page)).toBe(true);

        // Nothing moves over to make room, and the name stops short of its neighbor.
        expect(await spots()).toEqual(before);
        const name = (await logo(page).boundingBox())!;
        expect(await length(page)).toBeLessThanOrEqual(name.width + 2);
        const sameRow = before.filter(([, y]) => y < name.y + name.height);
        expect(sameRow).toHaveLength(width < 768 ? 1 : labels.length + 1);
        for (const [x] of sameRow) expect(x).toBeGreaterThan(name.x + name.width + 10);
      });
    }
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the logo is still drawn", async ({ page }) => {
    await page.goto("/");
    await expect(logo(page).locator("path").first()).toBeVisible();
  });
});
