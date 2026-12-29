import { expect, test } from "@playwright/test";

for (const lang of ["it", "de"]) {
  test(`/${lang} is the homepage in ${lang}, and its links stay in ${lang}`, async ({ page }) => {
    const response = await page.goto(`/${lang}`);

    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
    await page.locator("#work a").first().click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/work/hootsuite`));
    await expect(page.locator("html")).toHaveAttribute("lang", lang);
  });
}

test("menus, buttons and the interactive parts are in the page's language", async ({ page }) => {
  await page.goto("/de");
  await expect(page.getByRole("link", { name: "Projekte ansehen" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Deployen" })).toBeVisible();

  await page.goto("/it/work/hootsuite");
  await expect(page.getByRole("link", { name: "Torna ai progetti selezionati" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Una codebase, due brand" })).toBeVisible();
});

test("search engines are told about every language of a page", async ({ page }) => {
  await page.goto("/it/work/hootsuite");

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://sciolla.dev/it/work/hootsuite",
  );
  const alternates = await page
    .locator('link[rel="alternate"][hreflang]')
    .evaluateAll((links) => links.map((l) => [l.getAttribute("hreflang"), l.getAttribute("href")]));
  expect(Object.fromEntries(alternates)).toEqual({
    en: "https://sciolla.dev/work/hootsuite",
    it: "https://sciolla.dev/it/work/hootsuite",
    de: "https://sciolla.dev/de/work/hootsuite",
    "x-default": "https://sciolla.dev/work/hootsuite",
  });
});

test("the sitemap lists each language's pages", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();

  for (const path of ["/it", "/it/work/hootsuite", "/de", "/de/work/hootsuite"]) {
    expect(xml).toContain(`<loc>https://sciolla.dev${path}</loc>`);
  }
});

test("a language the site isn't in is a 404", async ({ page }) => {
  expect((await page.goto("/fr"))?.status()).toBe(404);
});

test("the language menu opens the same page in another language", async ({ page }) => {
  await page.goto("/work/hootsuite");
  const menu = page.getByRole("button", { name: "Language: English" });

  await expect(page.getByRole("link", { name: "Italiano" })).toBeHidden();
  await menu.click();
  await expect(page.getByRole("link", { name: "English" })).toHaveAttribute("aria-current", "true");
  await page.getByRole("link", { name: "Italiano" }).click();

  await expect(page).toHaveURL("/it/work/hootsuite");
  await expect(page.getByRole("button", { name: /Italiano/ })).toBeVisible();
});

test("the language menu works from the keyboard, and Escape closes it", async ({ page }) => {
  await page.goto("/it");
  const menu = page.getByRole("button", { name: /Italiano/ });

  await menu.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "English" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("link", { name: "English" })).toBeHidden();
  await expect(menu).toBeFocused();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the language menu still switches language", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Language: English" }).click();
    await page.getByRole("link", { name: "Deutsch" }).click();

    await expect(page).toHaveURL("/de");
  });
});

test("on a phone, the open menu stays on screen and under its button", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Language: English" });
  await menu.click();

  const list = page.locator("#language-menu");
  await expect(list).toBeInViewport({ ratio: 1 });
  const [button, box] = [(await menu.boundingBox())!, (await list.boundingBox())!];
  expect(box.y).toBeGreaterThanOrEqual(button.y + button.height - 1);
});
