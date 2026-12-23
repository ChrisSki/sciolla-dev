import { expect, test } from "vitest";
import { mapRepo } from "./repo-map";

/** The links as readable "from > to" pairs. */
function linksOf(sources: Record<string, string>) {
  const { files, links } = mapRepo(new Map(Object.entries(sources)));
  return links.map(([from, to]) => `${files[from].path} > ${files[to].path}`);
}

test("follows aliases, relative paths, index files, re-exports and lazy imports", () => {
  expect(
    linksOf({
      "app/page.tsx": `import { Hero } from "@/components/Hero";\nimport { t } from "../lib/i18n";\nconst Lazy = lazy(() => import("./tools"));`,
      "app/tools.tsx": `export { t } from "@/lib/i18n";`,
      "components/Hero.tsx": `import type { ReactNode } from "react";`,
      "lib/i18n/index.ts": "export const t = 1;",
    }),
  ).toEqual([
    "app/page.tsx > components/Hero.tsx",
    "app/page.tsx > lib/i18n/index.ts",
    "app/page.tsx > app/tools.tsx",
    "app/tools.tsx > lib/i18n/index.ts",
  ]);
});

test("an import that is only mentioned in a comment is not a link", () => {
  expect(linksOf({ "a.ts": `// import { b } from "./b";\n`, "b.ts": "export const b = 1;" })).toEqual([]);
});

test("a stylesheet depends on the tokens it reads and the classes it composes", () => {
  expect(
    linksOf({
      "app/tokens.css": ":root {\n  --color-ink: #000;\n}",
      "a.module.css": ".a { color: var(--color-ink); background: var(--color-ink); }",
      "b.module.css": `.b { composes: a from "./a.module.css"; inline-size: var(--own); }`,
    }),
  ).toEqual(["a.module.css > app/tokens.css", "b.module.css > a.module.css"]);
});

test("sorts files into four kinds and counts their lines", () => {
  const { files } = mapRepo(
    new Map([
      ["Hero.test.tsx", "one\n"],
      ["Hero.tsx", "one\ntwo\n"],
      ["e2e/home.spec.ts", "one"],
      ["hero.css", "one\ntwo\nthree\n"],
      ["vitest.config.mts", "one\n"],
    ]),
  );
  expect(files).toEqual([
    { path: "Hero.test.tsx", kind: "test", lines: 1 },
    { path: "Hero.tsx", kind: "component", lines: 2 },
    { path: "e2e/home.spec.ts", kind: "test", lines: 1 },
    { path: "hero.css", kind: "style", lines: 3 },
    { path: "vitest.config.mts", kind: "logic", lines: 1 },
  ]);
});
