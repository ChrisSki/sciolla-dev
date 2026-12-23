import type { ReactNode } from "react";
import { DeployProvider } from "@/components/DeployArt/DeployProvider";
import { XrayOffButton } from "@/components/xray/XrayOffButton";
import { XrayProvider } from "@/components/xray/XrayProvider";
import { deployHashes } from "@/lib/deploy-art/deploy-info";
import { mono, sans } from "./fonts";
import "./tokens.css";
import "./globals.css";

/**
 * The site's <html> and <body>: fonts, tokens, global CSS and providers.
 * Shared by the (site) root layout and global-not-found.tsx, which renders
 * without any layout. Studio's root layout doesn't use it.
 */
export function SiteDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <XrayProvider>
          {/* First, so it's one Tab away when a shared link opens with X-ray on. */}
          <XrayOffButton />
          {/* The commit this build was made from, for the footer. */}
          <DeployProvider hashes={deployHashes}>{children}</DeployProvider>
        </XrayProvider>
      </body>
    </html>
  );
}
