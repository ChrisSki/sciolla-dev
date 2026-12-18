import { expect, test } from "@playwright/test";

test("the nav's Build log and About links land on their sections", async ({ page }) => {
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });

  await nav.getByRole("link", { name: "Build log" }).click();
  await expect(page).toHaveURL(/#build-log$/);
  await expect(page.getByRole("region", { name: "Build log" })).toBeInViewport();

  await nav.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL(/#about$/);
  await expect(page.getByRole("region", { name: "About" })).toBeInViewport();
});

test("the build log shows entries and links to the repo", async ({ page }) => {
  await page.goto("/");
  const log = page.getByRole("region", { name: "Build log" });

  await expect(log.getByRole("article").first()).toBeVisible();
  await expect(log.getByRole("link", { name: "See the commits" })).toHaveAttribute(
    "href",
    /^https:\/\/github\.com\//,
  );
});

test("About lists each role, and the CV link downloads a PDF", async ({ page }) => {
  await page.goto("/");
  const about = page.getByRole("region", { name: "About" });

  for (const name of ["Hootsuite", "AviationDNA", "Guru"]) {
    await expect(about.getByRole("heading", { level: 3, name })).toBeVisible();
  }

  const downloadPromise = page.waitForEvent("download");
  await about.getByRole("link", { name: "Download CV" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("chris-sciolla-cv.pdf");

  const response = await page.request.get("/chris-sciolla-cv.pdf");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toBe("application/pdf");
});
