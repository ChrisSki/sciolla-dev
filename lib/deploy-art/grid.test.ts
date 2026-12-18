import { expect, test } from "vitest";
import { deployGrid } from "./xorshift";

test("the same hash always draws the same 12 × 5 grid", () => {
  const first = deployGrid("a3f9c21");
  expect(first).toHaveLength(60);
  expect(deployGrid("a3f9c21")).toEqual(first);
});

test("a commit's art doesn't change between releases of the site", () => {
  // The first row for the mockup's hash. If this changes, every past
  // deploy would get a different picture.
  expect(deployGrid("a3f9c21").slice(0, 12)).toEqual([
    "ink-circle", "gray-square", "outline-circle", "gray-square",
    "ink-square", "gray-square", "ink-square", "outline-circle",
    "ink-circle", "outline-square", "outline-square", "ink-circle",
  ]);
});

test("different commits draw different art", () => {
  expect(deployGrid("7be04d8")).not.toEqual(deployGrid("a3f9c21"));
});

test("a hash that isn't hex still draws instead of failing", () => {
  expect(deployGrid("zzzzzzz")).toHaveLength(60);
});
