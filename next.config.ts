import type { NextConfig } from "next";
import { sanity } from "next-sanity/live/cache-life";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // Sanity Live and the publish webhook revalidate on demand, so cached
  // content doesn't need Next's 15-minute default (Sanity's Cache Components guide).
  cacheLife: { default: sanity },
  partialPrefetching: true,
  experimental: {
    // Two root layouts ((site) and (studio)) need app/global-not-found.tsx
    // for unmatched URLs.
    globalNotFound: true,
  },
};

export default nextConfig;
