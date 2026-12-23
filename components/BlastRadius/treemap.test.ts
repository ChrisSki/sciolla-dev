import { expect, test } from "vitest";
import { treemap } from "./treemap";

test("block areas match their sizes, and together they fill the box without overlapping", () => {
  const sizes = [120, 80, 80, 40, 12, 5, 1];
  const box = { width: 0.65, height: 1 };
  const blocks = treemap(sizes, box);
  const total = sizes.reduce((sum, size) => sum + size, 0);

  expect(blocks).toHaveLength(sizes.length);
  blocks.forEach((a, i) => {
    expect(a.width * a.height).toBeCloseTo((sizes[i] / total) * 0.65, 8);
    expect(a.x).toBeGreaterThanOrEqual(0);
    expect(a.x + a.width).toBeLessThanOrEqual(box.width + 1e-9);
    expect(a.y + a.height).toBeLessThanOrEqual(box.height + 1e-9);
    for (const b of blocks.slice(i + 1)) {
      const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
      const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
      expect(Math.min(overlapX, overlapY)).toBeLessThan(1e-9);
    }
  });
});
