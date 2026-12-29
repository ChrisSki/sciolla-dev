import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * Presses Tab until the target has focus, failing if it never comes. Each
 * call starts from wherever focus is, so a run of calls also checks the order.
 */
async function tabTo(page: Page, target: Locator) {
  for (let presses = 0; presses < 40; presses++) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error(`Tab never reached ${target}`);
}

/** The focus ring is drawn on the element, or on its card for card links. */
async function expectFocusRing(target: Locator) {
  const outline = await target.evaluate((el) => {
    const ringed = getComputedStyle(el).outlineStyle !== "none" ? el : el.closest("article");
    return ringed ? getComputedStyle(ringed).outlineStyle : "none";
  });
  expect(outline).not.toBe("none");
}

test("the whole page works by keyboard alone, top to bottom", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  const lab = page.getByRole("region", { name: "Under the hood" });
  const footer = page.getByRole("contentinfo");

  // Nav
  for (const name of ["Work", "Under the hood", "Build log", "About", "Contact"]) {
    const link = nav.getByRole("link", { name });
    await tabTo(page, link);
    await expectFocusRing(link);
  }

  // Hero: Space turns a skill on, and Space again turns it off.
  const content = page.getByRole("button", { name: "content models" });
  await tabTo(page, content);
  await expectFocusRing(content);
  await page.keyboard.press("Space");
  await expect(content).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Space");
  await expect(content).toBeFocused();
  await expect(content).toHaveAttribute("aria-pressed", "false");
  for (const name of ["See my work", "Download CV"]) {
    const link = page.getByRole("main").getByRole("link", { name }).first();
    await tabTo(page, link);
    await expectFocusRing(link);
  }

  // Selected work
  const firstCase = page.getByRole("link", { name: /Design system components in Next.js/ });
  await tabTo(page, firstCase);
  await expectFocusRing(firstCase);

  // Lab: the deploy replay, the demo form and the slider.
  const ship = lab.getByRole("button", { name: "Ship it" });
  await tabTo(page, ship);
  await expectFocusRing(ship);
  await page.keyboard.press("Space");
  await expect(lab.getByRole("button", { name: "Pause" })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(lab.getByRole("button", { name: "Play" })).toBeFocused();
  const timeline = lab.getByRole("slider", { name: "Deploy timeline" });
  await tabTo(page, timeline);
  await expectFocusRing(timeline);

  const email = lab.getByRole("textbox", { name: "Email" });
  await tabTo(page, email);
  await page.keyboard.type("me@example.com");
  await tabTo(page, lab.getByRole("button", { name: "Subscribe" }));
  await page.keyboard.press("Enter");
  await expect(page).not.toHaveURL(/example\.com/);

  const slider = lab.getByRole("slider", { name: "comp to live" });
  await tabTo(page, slider);
  await expectFocusRing(slider);
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveValue("49");

  // Build log, About and the footer, ending on the last link on the page.
  for (const target of [
    page.getByRole("link", { name: "See the commits" }),
    page.getByRole("region", { name: "About" }).getByRole("link", { name: "Download CV" }),
    footer.getByRole("link", { name: "chris@sciolla.dev" }),
    footer.getByRole("link", { name: "GitHub" }),
    footer.getByRole("link", { name: "LinkedIn" }),
  ]) {
    await tabTo(page, target);
    await expectFocusRing(target);
  }
});

test("a nav link followed by keyboard jumps to its section", async ({ page }) => {
  await page.goto("/");
  await tabTo(page, page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Under the hood" }));
  await page.keyboard.press("Enter");

  await expect(page).toHaveURL(/#lab$/);
  await expect(page.getByRole("region", { name: "Under the hood" })).toBeInViewport();
  // The next Tab carries on from the Lab, not from the top of the page.
  await page.keyboard.press("Tab");
  await expect(page.getByRole("region", { name: "Under the hood" }).getByRole("button", { name: "Ship it" })).toBeFocused();
});

test("on a shared X-ray link, the off button is the first Tab stop", async ({ page }) => {
  await page.goto("/?xray=tokens");
  const off = page.getByRole("button", { name: "Turn X-ray off" });
  await expect(off).toBeVisible();

  await page.keyboard.press("Tab");
  await expect(off).toBeFocused();
  await expectFocusRing(off);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "tokens", exact: true })).toBeFocused();
});
