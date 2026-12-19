import { expect, test } from "@playwright/test";
import fixtures from "../lib/content/fixtures.json";

const [home] = fixtures.pages;
const [hootsuite] = fixtures.caseStudyPages;

for (const { path, url, seo, type } of [
  { path: "/", url: "https://sciolla.dev", seo: home.seo, type: "website" },
  {
    path: "/work/hootsuite",
    url: "https://sciolla.dev/work/hootsuite",
    seo: hootsuite.seo,
    type: "article",
  },
]) {
  test(`${path} has its title, description and Open Graph tags from the CMS`, async ({
    page,
  }) => {
    await page.goto(path);

    await expect(page).toHaveTitle(seo.title);
    const meta = (selector: string) =>
      page.locator(`head meta[${selector}]`).getAttribute("content");
    expect(await meta('name="description"')).toBe(seo.description);
    expect(await meta('property="og:title"')).toBe(seo.title);
    expect(await meta('property="og:description"')).toBe(seo.description);
    expect(await meta('property="og:type"')).toBe(type);
    expect(await meta('property="og:url"')).toBe(url);
  });
}

test("an unknown path shows the 404 page with a way home", async ({ page }) => {
  const response = await page.goto("/no-such-page");

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This page doesn’t exist",
  );
  await page.getByRole("link", { name: "Go to the homepage" }).click();
  await expect(page).toHaveURL("/");
});

// The route's static shell is sent before the slug is checked, so the status
// is 200 (Next.js docs: loading.js, Status codes). Next marks the page noindex.
test("an unknown case study shows the 404 page and isn't indexed", async ({
  page,
}) => {
  await page.goto("/work/no-such-case-study");

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "This page doesn’t exist",
  );
});

test("the favicon is served", async ({ page }) => {
  await page.goto("/");
  const href = await page.locator('head link[rel="icon"]').getAttribute("href");
  expect(href).toBeTruthy();
  const icon = await page.request.get(href!);
  expect(icon.ok()).toBe(true);
});

test("sitemap.xml lists the homepage and each case study", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBe(true);
  const xml = await response.text();
  expect(xml).toContain("<loc>https://sciolla.dev/</loc>");
  for (const page of fixtures.caseStudyPages) {
    expect(xml).toContain(`<loc>https://sciolla.dev/work/${page.slug}</loc>`);
  }
});

test("robots.txt keeps crawlers out of /api/ and /studio and points to the sitemap", async ({
  request,
}) => {
  const response = await request.get("/robots.txt");
  expect(response.ok()).toBe(true);
  const text = await response.text();
  expect(text).toContain("Disallow: /api/");
  expect(text).toContain("Disallow: /studio");
  expect(text).toContain("Sitemap: https://sciolla.dev/sitemap.xml");
});

test("llms.txt indexes the pages with their summaries", async ({ request }) => {
  const response = await request.get("/llms.txt");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("text/plain");
  const text = await response.text();
  expect(text).toContain(`# ${fixtures.siteSettings.name}`);
  expect(text).toContain(
    `[${hootsuite.title}](https://sciolla.dev/work/hootsuite): ${hootsuite.summary}`,
  );
});

test("the publish webhook only accepts POST", async ({ request }) => {
  const response = await request.get("/api/revalidate");
  expect(response.status()).toBe(405);
});
