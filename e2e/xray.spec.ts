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

for (const layer of LAYERS) {
  test(`${layer} can be turned off mid-page, and the page stays put`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.locator(`h1 [data-layer="${layer}"]`).click();
    const lab = page.getByRole("region", { name: "Under the hood" });
    await lab.evaluate((el) => el.scrollIntoView());
    const top = () => lab.evaluate((el) => Math.round(el.getBoundingClientRect().top));
    const before = await top();

    const off = page.getByRole("button", { name: "Turn X-ray off" });
    await expect(off).toBeInViewport({ ratio: 1 });
    await off.click();

    await expect(off).toHaveCount(0);
    // Scroll anchoring settles on the next frames.
    await page.waitForTimeout(100);
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
    // The next Tab carries on from the Lab.
    await page.keyboard.press("Tab");
    await expect(lab.getByRole("button", { name: "Ship it" })).toBeFocused();
  });
}

test("at the end of the page on a phone, the off button covers no footer link", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?xray=components");
  const off = page.getByRole("button", { name: "Turn X-ray off" });
  await expect(off).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));

  const button = (await off.boundingBox())!;
  for (const name of ["GitHub", "LinkedIn"]) {
    const link = (await page.getByRole("contentinfo").getByRole("link", { name }).boundingBox())!;
    expect(link.y + link.height, name).toBeLessThanOrEqual(button.y);
  }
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

// One chip per section, top to bottom.
const TOKENS = [
  "color.line",
  "type.statement",
  "space.section",
  "radius.card",
  "type.h2",
  "color.body",
  "type.footer",
];

for (const { device, width, height } of [
  { device: "a desktop", width: 1280, height: 800 },
  { device: "a phone", width: 390, height: 844 },
]) {
  test(`on ${device}, every section names a token, and no X-ray label covers another or the page's text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/?xray=all");
    await expect(page.getByText("<Hero />")).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    for (const token of TOKENS) {
      await expect(page.getByText(new RegExp(`^${token.replace(".", "\\.")} · `))).toBeVisible();
    }

    const overlaps = await page.evaluate((tokens) => {
      const labels = [...document.querySelectorAll<HTMLElement>('span[aria-hidden="true"]')].filter(
        (span) => /^(<\w+.*\/>|[\w[\].]+ · .+|locale: .+)$/.test(span.textContent ?? ""),
      );
      const chips = labels.filter((label) =>
        tokens.some((token) => label.textContent!.startsWith(`${token} · `)),
      );
      const covers = (a: DOMRect, b: DOMRect) =>
        a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

      const found: string[] = [];
      for (const chip of chips) {
        const box = chip.getBoundingClientRect();
        for (const label of labels) {
          if (label !== chip && covers(box, label.getBoundingClientRect())) {
            found.push(`${chip.textContent} / ${label.textContent}`);
          }
        }
        for (const text of document.querySelectorAll("nav a, h1, h2, h3, main p, footer p, footer a")) {
          if (covers(box, text.getBoundingClientRect())) {
            found.push(`${chip.textContent} / ${text.textContent}`);
          }
        }
      }
      return found;
    }, TOKENS);
    expect(overlaps).toEqual([]);
  });
}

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
