import { LETTERS } from "./letters";

type Point = [x: number, y: number];
type Spring = { x: number; v: number };

export type TowPlane = {
  /** Sets off each letter's unfolding in turn. */
  lead: Spring;
  /** How far each letter is unfolded, from 0 to 1. */
  folds: Spring[];
  /** How far the plane is above (-) or below (+) its usual height. */
  height: Spring;
  /** Seconds since the plane let go of the banner, or null when it's towing it. */
  drop: number | null;
  /** Seconds since the plane started back to pick up a new banner, or null. */
  comeback: number | null;
  /** Seconds of rippling so far. */
  time: number;
};

const TAU = Math.PI * 2;
const NAME = [..."Chris Sciolla"];
const isInitial = (letter: string) => letter === "C" || letter === "S";

const BANNER_PADDING = 12;
const BANNER_HALF_HEIGHT = 27;
const ROPE = 24;
/** The dropped banner ends up as a strip this thin on the ground, then slips away. */
const STRIP = 3.5;
/** The plane is out of sight by the time the strip goes. */
const PLANE_GONE = 1;
/** The least time the name stays up by itself after a drop. */
const DROP_SECONDS = 2.6;
const COMEBACK_SECONDS = 1;
/** The plane climbs or dives at most this far to follow the pointer. */
const STEER_LIMIT = 14;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;
/** How far through a stretch of time this is, from 0 to 1. */
const progress = (time: number, start: number, length: number) =>
  clamp((time - start) / length, 0, 1);
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOut = (t: number) => 1 - (1 - t) ** 3;

function pull(spring: Spring, target: number, stiffness: number, damping: number, dt: number) {
  spring.v += ((target - spring.x) * stiffness - spring.v * damping) * dt;
  spring.x += spring.v * dt;
}

const foldTarget = (letter: string, unfolded: boolean) => (unfolded || isInitial(letter) ? 1 : 0);

export function createTowPlane(): TowPlane {
  return {
    lead: { x: 0, v: 0 },
    folds: NAME.map((letter) => ({ x: foldTarget(letter, false), v: 0 })),
    height: { x: 0, v: 0 },
    drop: null,
    comeback: null,
    time: 0,
  };
}

/** The plane lets go of the banner. The name stays up until `unfolded` is false again. */
export function letGo(tow: TowPlane) {
  tow.drop ??= 0;
  tow.comeback = null;
}

/** Moves everything on by `dt` seconds. `steer` is the pointer's height, or null when it isn't near. */
export function step(tow: TowPlane, unfolded: boolean, steer: number | null, dt: number) {
  if (tow.drop !== null) {
    tow.drop += dt;
    if (tow.drop > DROP_SECONDS && !unfolded) {
      tow.drop = null;
      tow.comeback = 0;
    }
  } else if (tow.comeback !== null) {
    tow.comeback += dt;
    if (tow.comeback > COMEBACK_SECONDS) tow.comeback = null;
  }

  const dropped = tow.drop !== null;
  const towing = !dropped && tow.comeback === null;
  const nameOut = dropped || (towing && unfolded);
  pull(tow.lead, nameOut ? 1 : 0, dropped ? 90 : 40, dropped ? 18 : 11, dt);
  tow.folds.forEach((fold, i) => {
    const target = foldTarget(NAME[i], nameOut && tow.lead.x > i * 0.045);
    // A tap can drop the banner while it's folded, so it opens faster then.
    if (target) pull(fold, target, dropped ? 170 : 75, dropped ? 24 : 14, dt);
    else pull(fold, target, 120, 21, dt);
  });
  const height = towing ? clamp((steer ?? 0) * 0.28, -STEER_LIMIT, STEER_LIMIT) : 0;
  pull(tow.height, height, 40, 8, dt);
}

/** Jumps straight to the end, for reduced motion. */
export function settle(tow: TowPlane, unfolded: boolean) {
  Object.assign(tow, createTowPlane(), {
    lead: { x: unfolded ? 1 : 0, v: 0 },
    folds: NAME.map((letter) => ({ x: foldTarget(letter, unfolded), v: 0 })),
    time: tow.time,
  });
}

/** True once nothing but the ripple is left to move. */
export function isSettled({ lead, folds, height, drop, comeback }: TowPlane, unfolded: boolean) {
  const landed = drop !== null && drop > DROP_SECONDS && unfolded;
  return (
    (drop === null || landed) &&
    comeback === null &&
    Math.abs(height.v) < 0.5 &&
    [lead, ...folds].every(({ v }) => Math.abs(v) < 0.01) &&
    folds.every(({ x }, i) => Math.abs(x - foldTarget(NAME[i], unfolded)) < 0.01)
  );
}

const pair = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;
const closed = (points: Point[]) => `M${points.map(pair).join("L")}Z`;

/** Where the plane is relative to the tow line's end, and how steeply it climbs. */
function flight(drop: number | null, comeback: number | null) {
  let x = 0;
  if (drop !== null) x = 170 * (drop / 0.85) ** 1.7;
  if (comeback !== null) x = -230 * (1 - easeOut(progress(comeback, 0, 0.62)));
  // It leaves up one side of a curve and comes back down the other.
  return { x, y: -95 * (x / 150) ** 2, pitch: (Math.atan((-190 * x) / 150 ** 2) * 360) / TAU };
}

/**
 * What to draw. `ground` is how far below the logo's middle a dropped banner
 * lands. The letters are drawn in black, and in white only where they're on the
 * banner, so they turn black exactly where its edge leaves them.
 */
export function draw({ folds, height, drop, comeback, time }: TowPlane, ground: number) {
  const widths = NAME.map((letter, i) => LETTERS[letter].width * Math.max(0, folds[i].x));
  const end = BANNER_PADDING * 2 + widths.reduce((sum, width) => sum + width, 0);
  const hook = end + ROPE;

  // Letting go pulls everything straight.
  let slack = 1;
  if (drop !== null) slack = 1 - smooth(progress(drop, 0, 0.32));
  if (comeback !== null) slack = smooth(progress(comeback, 0.6, 0.4));
  const bob = (Math.sin(time * 2.1) * 1.6 + height.x) * slack;

  // The ripple runs back from the plane and grows toward the loose end.
  const lift = (x: number) => {
    const behind = Math.max(0, hook - x);
    const ripple = Math.min(behind / 130, 1) * 5.5 * Math.sin(behind * 0.034 - time * 5.2);
    return ripple * slack + bob * Math.exp(-behind / 110);
  };
  const bend = (x: number, y: number): Point => {
    const slope = (lift(x + 1) - lift(x - 1)) / 2;
    return [x - slope * y, lift(x) + y];
  };

  let start = 0;
  let top = -BANNER_HALF_HEIGHT;
  let bottom = BANNER_HALF_HEIGHT;
  // Once the banner is gone, the name moves over to line up with the page's edge.
  let nudge = 0;
  if (drop !== null) {
    const fall = (ground - STRIP - top) * progress(drop, 0.1, 0.46) ** 2;
    top += fall;
    bottom = Math.min(bottom + fall, ground);
    start = end * smooth(progress(drop, PLANE_GONE, 0.34));
    nudge = -BANNER_PADDING * smooth(progress(drop, PLANE_GONE, 0.4));
  } else if (comeback !== null) {
    const grown = easeOut(progress(comeback, 0.1, 0.35));
    top *= grown;
    bottom *= grown;
    nudge = -BANNER_PADDING * (1 - smooth(progress(comeback, 0, 0.32)));
  }
  const edge = (y: number) =>
    Array.from({ length: 27 }, (_, i) => bend(mix(start, end, i / 26), y));
  const banner =
    start < end && bottom > top ? closed([...edge(top), ...edge(bottom).reverse()]) : "";

  let left = BANNER_PADDING + nudge;
  const letters = NAME.map((letter, i) => {
    const from = left;
    left += widths[i];
    if (folds[i].x < 0.03) return "";
    return LETTERS[letter].outlines
      .map((outline) => {
        const points: Point[] = [];
        for (let p = 0; p < outline.length; p += 2) {
          points.push(bend(from + outline[p] * folds[i].x, outline[p + 1]));
        }
        return closed(points);
      })
      .join("");
  }).join("");

  const { x, y, pitch } = flight(drop, comeback);
  const tail: Point = [hook + x, bob + y];
  const tilt = pitch + clamp(height.v * 0.12, -14, 14) - 2;

  // The rope snaps back to the plane when it lets go.
  let reach = 1;
  if (drop !== null) reach = 1 - easeOut(progress(drop, 0, 0.16));
  if (comeback !== null) reach = easeOut(progress(comeback, 0.58, 0.2));
  const toward = ([toX, toY]: Point): Point => [
    mix(tail[0], toX, reach),
    mix(tail[1], toY, reach),
  ];
  const corners = [bend(end, -BANNER_HALF_HEIGHT), bend(end, BANNER_HALF_HEIGHT)];

  return {
    banner,
    letters,
    rope: reach > 0.02 ? closed([tail, ...corners.map(toward)]) : "",
    plane: `translate(${pair(tail)}) rotate(${tilt.toFixed(1)})`,
    planeInSight: drop === null || drop < PLANE_GONE,
  };
}
