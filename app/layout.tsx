import type { Metadata } from "next";
import { DeployProvider } from "@/components/DeployArt/DeployProvider";
import { XrayProvider } from "@/components/xray/XrayProvider";
import { deployHashes } from "@/lib/deploy-art/deploy-info";
import { SITE_URL } from "@/lib/site/url";
import { mono, sans } from "./fonts";
import "./tokens.css";
import "./globals.css";

// Pages set their own title, description and Open Graph from the CMS seo
// entries. This is the base for their URLs and the fallback title (404).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Chris Sciolla",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <XrayProvider>
          {/* Which commit the deploy art draws, shared with the footer. */}
          <DeployProvider hashes={deployHashes}>{children}</DeployProvider>
        </XrayProvider>
      </body>
    </html>
  );
}
