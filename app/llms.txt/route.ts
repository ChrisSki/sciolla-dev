import {
  getCaseStudyPage,
  getCaseStudySlugs,
  getHomePage,
  getSiteSettings,
} from "@/lib/content/client";
import { buildLlmsTxt } from "@/lib/site/llms";

// Every read is a cached CMS function, so this prerenders like the pages do
// and refreshes when the content tag is revalidated.
async function llmsTxt() {
  const [settings, home, slugs] = await Promise.all([
    getSiteSettings({ stega: false }),
    getHomePage({ stega: false }),
    getCaseStudySlugs(),
  ]);
  const caseStudies = await Promise.all(
    slugs.map((slug) => getCaseStudyPage(slug, { stega: false })),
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
