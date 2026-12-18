// Written by scripts/deploy-info.ts before dev, build, test and typecheck.
import info from "./deploy-info.generated.json";

/** The commit being built first, then up to four before it. */
export const deployHashes: string[] = info.hashes;
