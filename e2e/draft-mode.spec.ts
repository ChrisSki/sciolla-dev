import { expect, test } from "@playwright/test";

// Visitors never get Draft Mode code: Visual Editing, Studio or the draft
// banner's styles load only when Draft Mode is on. See docs/visual-editing.md.
for (const path of ["/", "/work/hootsuite"]) {
  test(`${path} loads no Visual Editing, Studio or draft banner code`, async ({ page }) => {
    const scripts: Promise<string>[] = [];
    page.on("response", (response) => {
      if (response.request().resourceType() === "script") scripts.push(response.text());
    });

    await page.goto(path);
    await page.waitForLoadState("networkidle");

    const code = await Promise.all(scripts);
    expect(code.length).toBeGreaterThan(0);
    for (const script of code) {
      // Strings found only in Visual Editing's and Studio's own chunks.
      expect(script).not.toContain("sanity-visual-editing");
      expect(script).not.toContain("data-sanity");
    }
    await expect(page.locator('style[data-href="draft-banner"]')).toHaveCount(0);
    await expect(page.getByRole("region", { name: "Draft preview" })).toHaveCount(0);
  });
}
