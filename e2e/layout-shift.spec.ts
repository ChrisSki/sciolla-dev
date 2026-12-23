import { devices, expect, test } from "@playwright/test";

// Google's "good" limit for Cumulative Layout Shift.
const GOOD_CLS = 0.1;

test.use({ viewport: devices["Pixel 7"].viewport, isMobile: true });

// A first visit on a slow connection, where the web font arrives after the text.
for (const path of ["/", "/work/hootsuite"]) {
  test(`${path} holds still while its fonts load on a slow phone`, async ({ page }) => {
    // The web font's stand-in is Arial, which Linux machines lack. Liberation
    // Sans has the same letter widths, so the page wraps as it does for visitors.
    await page.route("**/*.css", async (route) => {
      const response = await route.fetch();
      const css = await response.text();
      await route.fulfill({
        response,
        body: css.replaceAll("local(Arial)", 'local(Arial),local("Liberation Sans")'),
      });
    });
    // Long enough that the text is on screen before any font is.
    await page.route("**/*.woff2", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      await route.continue();
    });
    await page.addInitScript(() => {
      const shifts = { total: 0 };
      Object.assign(window, { shifts });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number;
          hadRecentInput: boolean;
        })[]) {
          if (!entry.hadRecentInput) shifts.total += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });

    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.evaluate(async () => {
      await document.fonts.ready;
      // Two frames, so a swap has been laid out and reported.
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
    });

    const total = await page.evaluate(
      () => (window as unknown as { shifts: { total: number } }).shifts.total,
    );
    expect(total).toBeLessThan(GOOD_CLS);
  });
}
