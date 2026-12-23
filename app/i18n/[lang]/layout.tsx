import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SITE_LOCALES, siteLocale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site/url";
import { SiteDocument } from "../../site-document";
import { SanityTools } from "./sanity-tools";

// Pages set their own title, description and Open Graph from the CMS seo
// entries. This is the base for their URLs and the fallback title (404).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Chris Sciolla",
};

export function generateStaticParams() {
  return SITE_LOCALES.map((lang) => ({ lang }));
}

/**
 * One prerendered copy of the site per language. Visitors never see /i18n/en:
 * next.config.ts maps the public addresses here, which keeps a mistyped
 * address like /abuot from being read as a language.
 */
export default async function SiteLayout({ children, params }: LayoutProps<"/i18n/[lang]">) {
  const locale = siteLocale((await params).lang);
  if (!locale) notFound();
  return (
    <SiteDocument locale={locale}>
      {children}
      {/* Reads Draft Mode at request time: Sanity Live, and the draft UI in Draft Mode. */}
      <Suspense fallback={null}>
        <SanityTools locale={locale} />
      </Suspense>
    </SiteDocument>
  );
}
