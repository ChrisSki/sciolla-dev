import type { MetadataRoute } from "next";
import { getCaseStudySlugs } from "@/lib/content/client";
import { localePath, SITE_LOCALES } from "@/lib/i18n";
import { siteUrl } from "@/lib/site/url";

// No lastModified: a request-time date would stop the sitemap prerendering.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getCaseStudySlugs();
  const paths = ["/", ...slugs.map((slug) => `/work/${slug}`)];
  return SITE_LOCALES.flatMap((locale) =>
    paths.map((path) => ({ url: siteUrl(localePath(locale, path)) })),
  );
}
