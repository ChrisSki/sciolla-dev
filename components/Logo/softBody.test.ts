import { expect, test } from "vitest";
import { blobPoints, createBody, isAtRest, step, type Point, type Touch } from "./softBody";

const FRAME = 1 / 120;
const NOTHING: Touch = { pointer: null, pressed: false };

function run(body: ReturnType<typeof createBody>, touch: Touch, seconds: number) {
  for (let t = 0; t < seconds; t += FRAME) step(body, touch, FRAME);
}

/** How far the blob's edge is from its center, straight out to the right. */
const rightEdge = (points: Point[]) => Math.max(...points.map(([x]) => x));
const area = (points: Point[]) =>
  Math.abs(
    points.reduce((sum, [x, y], i) => {
      const [nextX, nextY] = points[(i + 1) % points.length];
      return sum + x * nextY - nextX * y;
    }, 0) / 2,
  );

test("the blob reaches toward a pointer that comes near, and ignores one far away", () => {
  const still = rightEdge(blobPoints(createBody(), 0));

  const near = createBody();
  run(near, { pointer: [120, 0], pressed: false }, 2);
  expect(rightEdge(blobPoints(near, 0))).toBeGreaterThan(still + 10);

  const far = createBody();
  run(far, { pointer: [400, 0], pressed: false }, 2);
  expect(rightEdge(blobPoints(far, 0))).toBeCloseTo(still, 5);
});

test("touching the edge dents it, and the rest bulges to make up for it", () => {
  const still = blobPoints(createBody(), 0);
  const body = createBody();
  run(body, { pointer: [50, 0], pressed: false }, 2);
  const touched = blobPoints(body, 0);

  const width = (points: Point[]) => rightEdge(points) - Math.min(...points.map(([x]) => x));
  expect(width(touched)).toBeLessThan(width(still) - 5);
  expect(area(touched) / area(still)).toBeGreaterThan(0.9);
  expect(area(touched) / area(still)).toBeLessThan(1.1);
});

test("a press sets it wobbling, and it comes back to rest", () => {
  const body = createBody();
  expect(isAtRest(body)).toBe(true);

  step(body, { pointer: null, pressed: true }, FRAME);
  expect(isAtRest(body)).toBe(false);

  run(body, NOTHING, 4);
  expect(isAtRest(body)).toBe(true);
});

test("it stays in one piece when the pointer whips around on slow frames", () => {
  const body = createBody();
  for (let i = 0; i < 600; i++) {
    const angle = i * 2.4;
    step(body, { pointer: [Math.cos(angle) * 60, Math.sin(angle) * 60], pressed: i % 7 === 0 }, 0.016);
  }
  for (const [x, y] of blobPoints(body, 0)) {
    expect(Math.hypot(x, y)).toBeLessThan(120);
  }
});
