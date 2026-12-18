/**
 * The site's public address. Absolute URLs in metadata, the sitemap,
 * robots.txt and llms.txt are built from it. Preview deploys point here too,
 * which is fine: they aren't indexed.
 */
export const SITE_URL = "https://sciolla.dev";

/** An absolute URL on the site for a path such as "/work/hootsuite". */
export const siteUrl = (path: string) => new URL(path, SITE_URL).toString();
