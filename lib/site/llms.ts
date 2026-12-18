import type { CaseStudyPage, Page, SiteSettings } from "@/lib/content/types";
import { siteUrl } from "./url";

/**
 * The llms.txt index (llmstxt.org): the site's name, a one-line summary, then
 * the homepage and each case study with its summary. Everything comes from the CMS.
 */
export function buildLlmsTxt(
  settings: SiteSettings,
  home: Page,
  caseStudies: CaseStudyPage[],
): string {
  const lines = [
    `# ${settings.name}`,
    "",
    `> ${home.seo.description}`,
    "",
    "## Pages",
    "",
    `- [${home.seo.title}](${siteUrl("/")})`,
    ...caseStudies.map(
      (page) =>
        `- [${page.title}](${siteUrl(`/work/${page.slug}`)}): ${page.summary}`,
    ),
    "",
  ];
  return lines.join("\n");
}
