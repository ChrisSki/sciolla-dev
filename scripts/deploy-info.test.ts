import { expect, test } from "vitest";
import { FALLBACK_HASH, resolveHashes } from "./deploy-info";

const log = [
  "e15c6f0aa1111111111111111111111111111111",
  "7be04d8bb2222222222222222222222222222222",
  "4d2a9b3cc3333333333333333333333333333333",
].join("\n");

test("on Vercel the build's own commit comes first, then the recent log", () => {
  const git = (args: string[]) => (args[0] === "log" ? log : "ignored");
  expect(resolveHashes("a3f9c21ffffffffffffffffffffffffffffffff", git)).toEqual([
    "a3f9c21",
    "e15c6f0",
    "7be04d8",
    "4d2a9b3",
  ]);
});

test("locally it uses HEAD, which is also the newest log entry, only once", () => {
  const git = (args: string[]) =>
    args[0] === "rev-parse" ? "e15c6f0aa1111111111111111111111111111111" : log;
  expect(resolveHashes(undefined, git)).toEqual(["e15c6f0", "7be04d8", "4d2a9b3"]);
});

test("with no git at all it still has one hash to draw", () => {
  expect(resolveHashes(undefined, () => null)).toEqual([FALLBACK_HASH]);
});
