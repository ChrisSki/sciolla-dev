import { expect, test } from "vitest";
import { createTowPlane, draw, isSettled, letGo, settle, step, type TowPlane } from "./towPlane";

const FRAME = 1 / 120;
const GROUND = 85;

function run(tow: TowPlane, unfolded: boolean, seconds: number, steer: number | null = null) {
  for (let t = 0; t < seconds; t += FRAME) step(tow, unfolded, steer, FRAME);
}

const points = (path: string) =>
  [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(([, x, y]) => [Number(x), Number(y)]);
const xs = (path: string) => points(path).map(([x]) => x);
const ys = (path: string) => points(path).map(([, y]) => y);
const bannerLength = (tow: TowPlane) => Math.max(...xs(draw(tow, GROUND).banner));
const planeAt = (tow: TowPlane) =>
  draw(tow, GROUND).plane.match(/-?[\d.]+/g)!.map(Number) as [x: number, y: number, turn: number];

test("the banner unfolds to fit the full name, then folds back to the initials", () => {
  const tow = createTowPlane();
  const initials = draw(tow, GROUND);

  run(tow, true, 3);
  expect(bannerLength(tow)).toBeGreaterThan(280);
  expect(isSettled(tow, true)).toBe(true);
  // The letters all fit on it.
  expect(Math.max(...xs(draw(tow, GROUND).letters))).toBeLessThan(bannerLength(tow));

  run(tow, false, 3);
  expect(isSettled(tow, false)).toBe(true);
  expect(xs(draw(tow, GROUND).letters)).toHaveLength(xs(initials.letters).length);
  expect(bannerLength(tow)).toBeCloseTo(Math.max(...xs(initials.banner)), 0);
});

test("the plane climbs toward a pointer above it and dives toward one below", () => {
  const level = planeAt(createTowPlane())[1];

  const above = createTowPlane();
  run(above, false, 2, -40);
  expect(planeAt(above)[1]).toBeLessThan(level - 5);

  const below = createTowPlane();
  run(below, false, 2, 40);
  expect(planeAt(below)[1]).toBeGreaterThan(level + 5);
});

test("a dropped banner falls to the ground, and vanishes only after the plane is gone", () => {
  const tow = createTowPlane();
  run(tow, true, 3);
  letGo(tow);

  let top = -Infinity;
  let bannerGone = false;
  for (let t = 0; t < 2; t += FRAME) {
    step(tow, true, null, FRAME);
    const { banner, planeInSight } = draw(tow, GROUND);
    if (!banner) bannerGone = true;
    // It stays gone, and never goes while the plane is still in the picture.
    expect(Boolean(banner)).toBe(!bannerGone);
    if (planeInSight) expect(banner).not.toBe("");
    if (!banner || t < 0.4) continue;
    expect(Math.max(...ys(banner))).toBeLessThanOrEqual(GROUND);
    expect(Math.min(...ys(banner))).toBeGreaterThanOrEqual(top);
    top = Math.min(...ys(banner));
  }
  expect(top).toBeGreaterThan(GROUND - 5);
  expect(bannerGone).toBe(true);
});

test("the name is left behind whole, straight and where the banner started", () => {
  const tow = createTowPlane();
  run(tow, true, 3);
  letGo(tow);
  run(tow, true, 3);

  const { letters } = draw(tow, GROUND);
  // From the top of the "l" to the bottom of the round letters, with no ripple added.
  expect(Math.min(...ys(letters))).toBeGreaterThan(-20);
  expect(Math.max(...ys(letters))).toBeLessThan(17);
  expect(Math.min(...xs(letters))).toBeLessThan(3);
  expect(Math.max(...xs(letters))).toBeGreaterThan(260);
});

test("the name stays while it's hovered, then the plane is back with the initials", () => {
  const tow = createTowPlane();
  letGo(tow);
  run(tow, true, 10);
  expect(draw(tow, GROUND).planeInSight).toBe(false);
  expect(isSettled(tow, true)).toBe(true);

  run(tow, false, 3);
  expect(isSettled(tow, false)).toBe(true);
  expect(draw(tow, GROUND)).toEqual(draw({ ...createTowPlane(), time: tow.time }, GROUND));
});

test("with reduced motion it lands on the same picture the animation ends on", () => {
  const animated = createTowPlane();
  run(animated, true, 4);
  const jumped = createTowPlane();
  settle(jumped, true);

  expect(bannerLength(jumped)).toBeCloseTo(bannerLength(animated), 0);
  expect(planeAt(jumped)[0]).toBeCloseTo(planeAt(animated)[0], 0);
});
