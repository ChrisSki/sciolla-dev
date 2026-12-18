import type { MetadataRoute } from "next";
import { getCaseStudySlugs } from "@/lib/content/client";
import { siteUrl } from "@/lib/site/url";

// No lastModified: a request-time date would stop the sitemap prerendering.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getCaseStudySlugs();
  return [
    { url: siteUrl("/") },
    ...slugs.map((slug) => ({ url: siteUrl(`/work/${slug}`) })),
  ];
}
