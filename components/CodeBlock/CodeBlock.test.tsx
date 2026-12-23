import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import type { CodeLanguage } from "@/lib/content/types";
import { CodeBlock } from "./CodeBlock";

test("the snippet reads and copies exactly as it was written", async () => {
  const code = "// Yep\nstyled.button<{ $active: boolean }>``;\n\nconst a = {\n  b: 1,\n};";
  render(await CodeBlock({ locale: "en", code, language: "tsx" }));

  expect(screen.getByRole("group", { name: "Code example" }).textContent).toBe(code);
});

test("a keyboard user can focus the snippet to scroll long lines", async () => {
  render(await CodeBlock({ locale: "en", code: "const a = 1;", language: "tsx" }));

  expect(screen.getByRole("group", { name: "Code example" })).toHaveAttribute("tabindex", "0");
});

describe("each language Studio offers is highlighted", () => {
  const samples: Record<Exclude<CodeLanguage, "text">, string> = {
    tsx: "const a = <Button $active />;",
    typescript: "type A = { b: string };",
    jsx: "const a = <Button active />;",
    javascript: "const a = 'b';",
    css: ".a { color: red; }",
    html: '<a href="/work">Work</a>',
    json: '{ "a": true }',
    sh: "npm run build # build",
  };

  test.each(Object.entries(samples))("%s", async (language, code) => {
    render(await CodeBlock({ locale: "en", code, language: language as CodeLanguage }));

    const block = screen.getByRole("group", { name: "Code example" });
    const colors = new Set(
      [...block.querySelectorAll<HTMLElement>("[style]")].map((el) => el.style.color),
    );
    expect(block.textContent).toBe(code);
    expect(colors.size).toBeGreaterThan(1);
  });
});

test("plain text is shown without colors", async () => {
  render(await CodeBlock({ locale: "en", code: "const a = 1;", language: "text" }));

  const block = screen.getByRole("group", { name: "Code example" });
  expect(block.textContent).toBe("const a = 1;");
  expect(block.querySelector("[style*='token']")).toBeNull();
});
