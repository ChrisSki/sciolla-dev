// Written by scripts/repo-map.ts before dev, build, test and typecheck.
import map from "./repo-map.generated.json";

export type FileKind = "component" | "test" | "logic" | "style";

export type RepoMap = {
  files: { path: string; kind: FileKind; lines: number }[];
  /** [from, to] indexes into files: `from` imports `to`, or reads its tokens. */
  links: number[][];
};

export const repoMap = map as RepoMap;
