import { IBM_Plex_Mono, Schibsted_Grotesk } from "next/font/google";

// latin-ext covers the accented letters in the en-XA pseudo-locale.
export const sans = Schibsted_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
});

// Mono is only for code and data (X-ray tags, token names, hashes), none of it
// above the fold with X-ray off, so it isn't preloaded.
export const mono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});
