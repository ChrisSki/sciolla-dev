import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Two root layouts ((site) and (studio)) need app/global-not-found.tsx
    // for unmatched URLs.
    globalNotFound: true,
  },
};

export default nextConfig;
