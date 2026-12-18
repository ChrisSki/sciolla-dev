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
