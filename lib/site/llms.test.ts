import { expect, test } from "vitest";
import fixtures from "@/lib/content/fixtures.json";
import type { ContentFixtures } from "@/lib/content/types";
import { buildLlmsTxt } from "./llms";

const content = fixtures as ContentFixtures;

test("llms.txt names the site, summarises it, and links every page with its summary", () => {
  const [home] = content.pages;
  const [hootsuite] = content.caseStudyPages;
  const text = buildLlmsTxt(content.siteSettings, home, [hootsuite]);

  expect(text.startsWith(`# ${content.siteSettings.name}\n`)).toBe(true);
  expect(text).toContain(`> ${home.seo.description}`);
  expect(text).toContain(`- [${home.seo.title}](https://sciolla.dev/)\n`);
  expect(text).toContain(
    `- [${hootsuite.title}](https://sciolla.dev/work/hootsuite): ${hootsuite.summary}`,
  );
});
