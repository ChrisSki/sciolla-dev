import { expect, test } from "@playwright/test";

test("homepage loads without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "I’m Chris Sciolla. I build marketing sites, and the components, tokens, content models and localization behind them.",
  );
  expect(errors).toEqual([]);
});
