import type { NextConfig } from "next";
import { sanity } from "next-sanity/live/cache-life";
import { SITE_LOCALES } from "./lib/i18n";

const PREFIXES = SITE_LOCALES.filter((locale) => locale !== "en").join("|");

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The site's pages live in app/i18n/[lang]. English has no prefix.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/i18n/en" },
        { source: "/work/:slug", destination: "/i18n/en/work/:slug" },
        { source: `/:lang(${PREFIXES})`, destination: "/i18n/:lang" },
        { source: `/:lang(${PREFIXES})/work/:slug`, destination: "/i18n/:lang/work/:slug" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  // Sanity Live and the publish webhook revalidate on demand, so cached
  // content doesn't need Next's 15-minute default (Sanity's Cache Components guide).
  cacheLife: { default: sanity },
  partialPrefetching: true,
  experimental: {
    // Two root layouts (i18n/[lang] and (studio)) need app/global-not-found.tsx
    // for unmatched URLs.
    globalNotFound: true,
  },
};

export default nextConfig;
