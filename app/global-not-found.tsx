import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site/url";
import { NotFoundPage } from "./not-found-page";
import { SiteDocument } from "./site-document";

// The app has two root layouts, i18n/[lang] and (studio), so a URL that matches
// no route has no layout to render in. Next renders this file instead.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Chris Sciolla",
};

export default function GlobalNotFound() {
  return (
    <SiteDocument locale="en">
      <NotFoundPage locale="en" />
    </SiteDocument>
  );
}
