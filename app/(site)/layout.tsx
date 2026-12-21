import type { Metadata } from "next";
import { Suspense } from "react";
import { SITE_URL } from "@/lib/site/url";
import { SiteDocument } from "../site-document";
import { SanityTools } from "./sanity-tools";

// Pages set their own title, description and Open Graph from the CMS seo
// entries. This is the base for their URLs and the fallback title (404).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Chris Sciolla",
};

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <SiteDocument>
      {children}
      {/* Reads Draft Mode at request time: Sanity Live, and the draft UI in Draft Mode. */}
      <Suspense fallback={null}>
        <SanityTools />
      </Suspense>
    </SiteDocument>
  );
}
