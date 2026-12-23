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
