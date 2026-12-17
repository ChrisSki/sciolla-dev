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

  await expect(page.getByRole("button", { name: "Components" })).toHaveAttribute(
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

  await page.getByRole("button", { name: "Components" }).click();
  await expect(page).toHaveURL(/\?xray=components$/);
  await page.getByRole("button", { name: "Off" }).click();
  await expect(page).toHaveURL(/\/$/);

  expect(await page.evaluate(() => window.history.length)).toBe(entries);
  await expect(page.getByText("<Hero />")).toHaveCount(0);
});
