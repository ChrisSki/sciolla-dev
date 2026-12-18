import type { Metadata } from "next";
import { DeployProvider } from "@/components/DeployArt/DeployProvider";
import { XrayProvider } from "@/components/xray/XrayProvider";
import { deployHashes } from "@/lib/deploy-art/deploy-info";
import { mono, sans } from "./fonts";
import "./tokens.css";
import "./globals.css";

// Placeholder until Task 20 reads title and description from the CMS seo entries.
export const metadata: Metadata = {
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
