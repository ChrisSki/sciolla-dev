// Captures the commit being built and the four before it, for the Lab's
// deploy art and the footer. Runs before dev, build, test and typecheck
// (see package.json), and writes a gitignored JSON file the app imports.
//
// Run with plain `node`: Node 22.18+ runs TypeScript files natively.

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

/** Used when there is no git history at all, so the art still renders. */
export const FALLBACK_HASH = "a3f9c21";
const SHORT = 7;
const MAX = 5;

/**
 * The current hash first (Vercel's env var, then HEAD, then the fallback),
 * followed by up to four recent ones from the log, shortened and deduplicated.
 */
export function resolveHashes(
  envSha: string | undefined,
  git: (args: string[]) => string | null,
): string[] {
  const current = (envSha || git(["rev-parse", "HEAD"]) || FALLBACK_HASH).slice(0, SHORT);
  const recent = (git(["log", "-5", "--format=%H"]) ?? "")
    .split("\n")
    .filter(Boolean)
    .map((sha) => sha.slice(0, SHORT));
  return [...new Set([current, ...recent])].slice(0, MAX);
}

function git(args: string[]): string | null {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

if (import.meta.main) {
  const hashes = resolveHashes(process.env.VERCEL_GIT_COMMIT_SHA, git);
  const file = new URL("../lib/deploy-art/deploy-info.generated.json", import.meta.url);
  writeFileSync(file, `${JSON.stringify({ hashes }, null, 2)}\n`);
  console.log(`deploy-info: ${hashes.join(", ")}`);
}
