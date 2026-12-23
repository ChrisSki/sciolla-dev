// Maps the repo's TypeScript and CSS files and what each one depends on, for
// the Lab's blast radius. Runs before dev, build, test and typecheck (see
// package.json), and writes a gitignored JSON file the app imports.
//
// It reads the disk rather than git, so it also works where there's no history.

import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import type { FileKind, RepoMap } from "../lib/repo-map/repo-map";

const SOURCE = /\.(tsx?|mts|css)$/;
/** Its custom properties are the design tokens; reading one is a dependency. */
const TOKENS = "app/tokens.css";

function kindOf(path: string): FileKind {
  if (/\.(test|spec)\.tsx?$/.test(path)) return "test";
  if (path.endsWith(".css")) return "style";
  return path.endsWith(".tsx") ? "component" : "logic";
}

/** Builds the map from each file's repo path and contents. */
export function mapRepo(sources: Map<string, string>): RepoMap {
  const paths = [...sources.keys()].sort();
  const indexOf = new Map(paths.map((path, i) => [path, i]));

  const resolve = (from: string, specifier: string) => {
    const base = specifier.startsWith("@/")
      ? specifier.slice(2)
      : specifier.startsWith(".")
        ? posix.join(posix.dirname(from), specifier)
        : null;
    if (base === null) return undefined;
    return ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]
      .map((ending) => indexOf.get(base + ending))
      .find((index) => index !== undefined);
  };

  const tokens = new Set(
    [...(sources.get(TOKENS) ?? "").matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((match) => match[1]),
  );

  const links = paths.flatMap((path, from) => {
    const text = sources.get(path)!;
    const specifiers = path.endsWith(".css")
      ? [...text.matchAll(/composes:[^;]*?from\s+["']([^"']+)["']/g)].map((match) => match[1])
      : ts.preProcessFile(text).importedFiles.map((file) => file.fileName);
    const to = new Set(specifiers.map((specifier) => resolve(path, specifier)));
    if ([...text.matchAll(/var\((--[\w-]+)/g)].some((match) => tokens.has(match[1]))) {
      to.add(indexOf.get(TOKENS));
    }
    return [...to].filter((i) => i !== undefined && i !== from).map((i) => [from, i as number]);
  });

  return {
    files: paths.map((path) => ({
      path,
      kind: kindOf(path),
      lines: sources.get(path)!.trimEnd().split("\n").length,
    })),
    links,
  };
}

/** Every source file under root, skipping packages, dot folders and generated types. */
function readSources(root: string): Map<string, string> {
  const sources = new Map<string, string>();
  const visit = (folder: string) => {
    for (const entry of readdirSync(posix.join(root, folder), { withFileTypes: true })) {
      if (entry.name.startsWith(".") || entry.name === "node_modules") continue;
      const path = posix.join(folder, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (SOURCE.test(path) && !path.endsWith(".d.ts")) {
        sources.set(path, readFileSync(posix.join(root, path), "utf8"));
      }
    }
  };
  visit("");
  return sources;
}

if (import.meta.main) {
  const map = mapRepo(readSources(fileURLToPath(new URL("..", import.meta.url))));
  const file = new URL("../lib/repo-map/repo-map.generated.json", import.meta.url);
  writeFileSync(file, `${JSON.stringify(map)}\n`);
  console.log(`repo-map: ${map.files.length} files, ${map.links.length} links`);
}
