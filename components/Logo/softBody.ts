export type Point = [x: number, y: number];

type Spring = { x: number; v: number };

export type SoftBody = {
  /** How far each point of the rim is pushed out (+) or in (-) from its resting shape. */
  rim: Spring[];
  /** How far the whole blob leans toward the pointer. */
  leanX: Spring;
  leanY: Spring;
  pressed: boolean;
};

export type Touch = {
  /** Where the pointer is, in the logo's own units, or null when there is none. */
  pointer: Point | null;
  pressed: boolean;
};

const TAU = Math.PI * 2;
const POINTS = 32;
const RADIUS_X = 57;
const RADIUS_Y = 50;
/** The blob starts to notice the pointer this far from its center. */
export const REACH = 190;

/** What makes the outline irregular: waves around the rim, as [waves, size, offset]. */
const SHAPE = [
  [2, 0.097, 2.93],
  [3, 0.055, 5.45],
  [4, 0.025, 0],
  [5, 0.012, 0.42],
];

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const angleOf = (i: number) => (i / POINTS) * TAU;
const newSpring = (): Spring => ({ x: 0, v: 0 });

function pull(spring: Spring, target: number, stiffness: number, damping: number, dt: number) {
  spring.v += ((target - spring.x) * stiffness - spring.v * damping) * dt;
  spring.x += spring.v * dt;
}

/** The slowly changing outline, as a multiple of the radius. `time` is in seconds. */
function outlineAt(angle: number, time: number) {
  return SHAPE.reduce((sum, [waves, size, offset]) => {
    const drift = 0.7 * Math.sin(time * 0.32 * Math.sqrt(waves) + offset);
    const swell = 1 + 0.35 * Math.sin(time * 0.55 + waves);
    return sum + size * swell * Math.cos(waves * angle + offset + drift);
  }, 1);
}

export function createBody(): SoftBody {
  return {
    rim: Array.from({ length: POINTS }, newSpring),
    leanX: newSpring(),
    leanY: newSpring(),
    pressed: false,
  };
}

/** Moves the body on by `dt` seconds. */
export function step(body: SoftBody, { pointer, pressed }: Touch, dt: number) {
  const { rim, leanX, leanY } = body;

  if (pressed && !body.pressed) {
    rim.forEach((point, i) => (point.v -= 70 + 50 * Math.cos(3 * angleOf(i))));
  }
  body.pressed = pressed;

  const [px, py] = pointer ?? [0, 0];
  const distance = pointer ? Math.hypot(px, py) : Infinity;
  const attraction = clamp((REACH - distance) / 110);
  pull(leanX, px * 0.13 * attraction, 120, 9, dt);
  pull(leanY, py * 0.13 * attraction, 120, 9, dt);

  // Up close the pointer dents the rim. Further out the rim reaches for it.
  const touching = clamp((92 - distance) / 30);
  const targets = rim.map((_, i) => {
    if (!attraction) return 0;
    const angle = angleOf(i);
    const x = Math.cos(angle) * RADIUS_X;
    const y = Math.sin(angle) * RADIUS_Y;
    const dent = (pressed ? 34 : 20) * Math.exp(-((x - px) ** 2 + (y - py) ** 2) / 900);
    const facing = Math.max(0, Math.cos(angle - Math.atan2(py, px)));
    return (1 - touching) * attraction * 22 * facing ** 5 - touching * dent;
  });
  // What goes in on one side comes out on the others, so it keeps its volume.
  const mean = targets.reduce((sum, target) => sum + target, 0) / POINTS;

  const before = rim.map((point) => point.x);
  rim.forEach((point, i) => {
    const neighbors = (before[(i + 1) % POINTS] + before[(i - 1 + POINTS) % POINTS]) / 2;
    point.v += (neighbors - before[i]) * 260 * dt;
    pull(point, targets[i] - mean, 190, 7.5, dt);
  });
}

/** True once nothing is visibly moving, even if a resting pointer holds a dent. */
export function isAtRest({ rim, leanX, leanY }: SoftBody) {
  return [...rim, leanX, leanY].every(({ v }) => Math.abs(v) < 0.5);
}

/** The rim's push at any angle, eased between the two nearest points. */
function pushAt(rim: Spring[], angle: number) {
  const position = (((angle / TAU) % 1) + 1) * POINTS;
  const i = Math.floor(position);
  const t = position - i;
  const eased = t * t * (3 - 2 * t);
  return rim[i % POINTS].x * (1 - eased) + rim[(i + 1) % POINTS].x * eased;
}

export function blobPoints({ rim, leanX, leanY }: SoftBody, time: number): Point[] {
  return rim.map(({ x: push }, i) => {
    const angle = angleOf(i);
    const outline = outlineAt(angle, time);
    return [
      Math.cos(angle) * (RADIUS_X * outline + push) + leanX.x,
      Math.sin(angle) * (RADIUS_Y * outline + push) + leanY.x,
    ];
  });
}

/** Bends a letter with the blob: hardly at its center, fully at its rim. */
export function bend({ rim, leanX, leanY }: SoftBody, time: number, letter: Point[]): Point[] {
  return letter.map(([x, y]) => {
    const angle = Math.atan2(y / RADIUS_Y, x / RADIUS_X);
    const depth = clamp(Math.hypot(x / RADIUS_X, y / RADIUS_Y)) ** 2;
    const push = (pushAt(rim, angle) + (outlineAt(angle, time) - 1) * 30) * depth;
    return [
      x + Math.cos(angle) * push + leanX.x * 1.15,
      y + Math.sin(angle) * push + leanY.x * 1.15,
    ];
  });
}

const pair = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

export function straightPath(points: Point[]) {
  return `M${points.map(pair).join("L")}Z`;
}

/** A smooth closed curve through every point (Catmull-Rom, as Béziers). */
export function smoothPath(points: Point[]) {
  const at = (i: number) => points[(i + points.length) % points.length];
  const curves = points.map((from, i) => {
    const to = at(i + 1);
    const [before, after] = [at(i - 1), at(i + 2)];
    const leave: Point = [from[0] + (to[0] - before[0]) / 6, from[1] + (to[1] - before[1]) / 6];
    const arrive: Point = [to[0] - (after[0] - from[0]) / 6, to[1] - (after[1] - from[1]) / 6];
    return `C${pair(leave)} ${pair(arrive)} ${pair(to)}`;
  });
  return `M${pair(points[0])}${curves.join("")}Z`;
}
