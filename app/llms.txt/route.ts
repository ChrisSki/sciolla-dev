import {
  getCaseStudyPage,
  getCaseStudySlugs,
  getHomePage,
  getSiteSettings,
} from "@/lib/content/client";
import { PUBLISHED } from "@/lib/content/live";
import { buildLlmsTxt } from "@/lib/site/llms";

// Every read is a cached CMS function, so this prerenders like the pages do
// and refreshes when the content tag is revalidated.
async function llmsTxt() {
  const [settings, home, slugs] = await Promise.all([
    getSiteSettings("en", PUBLISHED),
    getHomePage("en", PUBLISHED),
    getCaseStudySlugs(),
  ]);
  const caseStudies = await Promise.all(
    slugs.map((slug) => getCaseStudyPage(slug, "en", PUBLISHED)),
  );
  return buildLlmsTxt(
    settings,
    home,
    caseStudies.filter((page) => page !== null),
  );
}

export async function GET() {
  return new Response(await llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
