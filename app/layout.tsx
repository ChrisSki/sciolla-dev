import type { Metadata } from "next";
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
      <body>{children}</body>
    </html>
  );
}
