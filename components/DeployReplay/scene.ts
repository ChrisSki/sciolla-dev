import type { DeployRecording } from "@/lib/deploy-art/launch";
import { END, LENGTH, START } from "./timeline";

// What the replay shows at a moment, as plain data. The picture is a pure
// function of time, so it can be scrubbed, paused and replayed.
//
// The model: a plank. Whatever stands on its top is live. The next version is
// built on the underside, then the plank rolls over. Both versions share one
// layout, mirrored, so the end of a replay is the start of the next. The plank
// is narrow and the blocks stand in a line, so both sides show at once.

export type Vec3 = [number, number, number];
export type Look = "ink" | "outline" | "tile" | "ghost" | "slab";

export type Box = {
  min: Vec3;
  max: Vec3;
  look: Look;
  alpha: number;
  /** One of the site's pages, on the face pointing away from the slab. */
  page?: { index: number; drawn: number };
};

/** A source file on its way in. `box` is where it lands; `p` runs 0 to 1. */
export type Flier = { box: Box; p: number; seed: number };

export type Frame = {
  /** Degrees. Tilt rolls the plank over; 0 is at rest, -180 is flipped. */
  tilt: number;
  /** How far the plank is turned side-on: 1 at rest, -1 once flipped. */
  turn: number;
  zoom: number;
  /** The point in the model at the middle of the picture. */
  focus: [number, number];
  boxes: Box[];
  fliers: Flier[];
  /** Where the checking scan is, along x. */
  scan: number | null;
  /** The plank's half size. */
  plank: Vec3;
};

type Slot = { x: number; z: number; w: number; d: number; h: number };
type FileTile = { bundle: number; from: number; to: number; arrives: number; seed: number };
export type Model = { slots: Slot[]; files: FileTile[]; plank: Vec3; pagesAt: number };

const THICK = 0.2;
/** How far below the plank the next version is built, before it's uploaded. */
const GAP = 0.9;
const FLIGHT = 700;
/** Into the live beat, the moment the new version takes over. */
export const SWAP = 560;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const out = (k: number) => 1 - (1 - k) ** 3;
/** A steady 0 to 1 from a whole number, for jitter that never changes. */
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Eases through [time, value] points. */
function track(points: [number, number][], t: number): number {
  if (t <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [t1, v1] = points[i];
    if (t < t1) {
      const [t0, v0] = points[i - 1];
      return lerp(v0, v1, inOut((t - t0) / (t1 - t0)));
    }
  }
  return points[points.length - 1][1];
}

/**
 * Lays the bundles out and shares the files between them. Each block's volume
 * is its bundle's real size. The three biggest get page-shaped faces. Which
 * file went into which bundle isn't recorded, so files are dealt out to fill
 * each bundle in proportion.
 */
export function buildModel({ files, bundles }: DeployRecording): Model {
  const BIG = { w: 2.5, d: 3.3, h: 3 };
  const SPACE = 0.5;
  const perByte = (BIG.w * BIG.d * BIG.h) / bundles[0];
  const sizes = bundles.map((bytes, i) => {
    const volume = bytes * perByte;
    const side = Math.cbrt(volume);
    return i < 3 ? { w: BIG.w, d: BIG.d, h: volume / (BIG.w * BIG.d) } : { w: side, d: side, h: side };
  });

  // One line along the plank: the big three in the middle, and the small
  // blocks two deep on either side.
  const small = bundles.map((_, i) => i).slice(3);
  const pairs: number[][] = [];
  for (let i = 0; i < small.length; i += 2) pairs.push(small.slice(i, i + 2));
  const leftCount = Math.floor(pairs.length / 2);
  const columns = [...pairs.slice(0, leftCount), [1], [0], [2], ...pairs.slice(leftCount)].filter(
    (column) => column.every((i) => i < bundles.length),
  );
  const slots: Slot[] = [];
  let x = 0;
  for (const column of columns) {
    const width = Math.max(...column.map((i) => sizes[i].w));
    column.forEach((i, row) => {
      const z = column.length === 1 ? 0 : row === 0 ? -1 : 1;
      slots[i] = { x: x + width / 2, z, ...sizes[i] };
    });
    x += width + SPACE;
  }
  const length = x - SPACE;
  for (const slot of slots) slot.x -= length / 2;
  const plank: Vec3 = [length / 2 + 0.7, THICK, BIG.d / 2 + 0.6];

  const fileTotal = files.reduce((sum, bytes) => sum + bytes, 0);
  const bundleTotal = bundles.reduce((sum, bytes) => sum + bytes, 0);
  const owed = bundles.map((bytes) => (bytes / bundleTotal) * fileTotal);
  const held: number[][] = bundles.map(() => []);
  files.forEach((bytes, index) => {
    const bundle = owed.indexOf(Math.max(...owed));
    owed[bundle] -= bytes;
    held[bundle].push(index);
  });

  const tiles: (FileTile & { order: number })[] = [];
  held.forEach((list, bundle) => {
    const sum = list.reduce((s, index) => s + files[index], 0);
    let from = 0;
    list.forEach((index, rank) => {
      const to = from + files[index] / sum;
      // Every pile grows at the same pace.
      tiles.push({ bundle, from, to, arrives: 0, seed: index, order: (rank + noise(index)) / list.length });
      from = to;
    });
  });
  tiles.sort((a, b) => a.order - b.order);
  const window = LENGTH.code - FLIGHT - 200;
  tiles.forEach((tile, i) => {
    tile.arrives = FLIGHT + (i / (tiles.length - 1)) * window;
  });

  return { slots, files: tiles, plank, pagesAt: slots[0].x };
}

/**
 * A box on one side of the slab. `from` and `to` are distances out from the
 * slab's face. The underside mirrors the top, so it reads the same once flipped.
 */
function place(slot: Slot, side: 1 | -1, from: number, to: number, grow = 1, dx = 0, dz = 0): Pick<Box, "min" | "max"> {
  const halfW = (slot.w * grow) / 2;
  const halfD = (slot.d * grow) / 2;
  const x = slot.x + dx;
  const z = side * (slot.z + dz);
  const [near, far] = [side * (THICK + from), side * (THICK + to)];
  return {
    min: [x - halfW, Math.min(near, far), z - halfD],
    max: [x + halfW, Math.max(near, far), z + halfD],
  };
}

/**
 * The picture at playback time `t` (ms). `tip` is how far the hold has tipped
 * the slab up before the replay starts, 0 to 1.
 */
export function sceneAt(model: Model, tip: number, t: number): Frame {
  const { slots, plank } = model;
  const boxes: Box[] = [{ min: [-plank[0], -plank[1], -plank[2]], max: plank, look: "slab", alpha: 1 }];
  const fliers: Flier[] = [];
  const done = t >= END;

  // The camera.
  const lifted = inOut(clamp(tip));
  const playing = t > 0;
  const S = START;
  const REST = { tilt: 0, turn: 1, zoom: 1.08, y: 0.9 };
  const BUILD = { tilt: -56, turn: 0.7, zoom: 0.94, y: -0.5 };
  const close: [number, number] = [model.pagesAt, -2];
  const focusOn = track([[S.pages, 0], [S.pages + 800, 1], [S.upload, 1], [S.upload + 900, 0]], t);
  const pose = playing
    ? {
        tilt: track(
          [[S.pages, BUILD.tilt], [S.pages + 800, -74], [S.upload, -74], [S.upload + 900, BUILD.tilt],
           [S.live - 450, BUILD.tilt], [S.live, -48], [S.live + 950, -184], [S.live + 1250, -180]], t),
        turn: track([[S.pages, BUILD.turn], [S.pages + 800, 0.35], [S.upload, 0.35], [S.live, 0], [S.live + 1000, -REST.turn]], t),
        zoom: track(
          [[S.pages, BUILD.zoom], [S.pages + 800, 1.5], [S.upload, 1.5], [S.upload + 900, BUILD.zoom],
           [S.live, BUILD.zoom], [S.live + 1000, REST.zoom]], t),
        focus: [close[0] * focusOn, lerp(track([[S.live, BUILD.y], [S.live + 1000, -REST.y]], t), close[1], focusOn)] as [number, number],
      }
    : {
        tilt: lerp(REST.tilt, BUILD.tilt, lifted),
        turn: lerp(REST.turn, BUILD.turn, lifted),
        zoom: lerp(REST.zoom, BUILD.zoom, lifted),
        focus: [0, lerp(REST.y, BUILD.y, lifted)] as [number, number],
      };

  // The version on top: live until the swap, then it empties and falls away.
  const sinceSwap = t - S.live - SWAP;
  const leaving = clamp((sinceSwap - 100) / 900);
  if (!done) {
    slots.forEach((slot, i) => {
      const fall = leaving ** 3 * 4;
      boxes.push({
        ...place(slot, 1, fall, fall + slot.h),
        look: sinceSwap < 0 ? "ink" : "ghost",
        alpha: 1 - leaving,
        page: i < 3 ? { index: i, drawn: 1 } : undefined,
      });
    });
  }

  // The version underneath.
  const scan = t >= S.check && t < S.pages ? lerp(-plank[0] - 0.6, plank[0] + 0.6, (t - S.check) / LENGTH.check) : null;
  if (playing) {
    slots.forEach((slot, i) => {
      const docked = done ? 1 : out(clamp((t - S.upload - 250 - i * 120) / 420));
      const gap = GAP * (1 - docked);
      const packed = inOut(clamp((t - S.compile - 250 - i * 75) / 600));
      const whole = place(slot, -1, gap, gap + slot.h);

      if (packed < 1) {
        // A loose pile of files, squeezing into a block.
        const loose = lerp(1.32, 1, packed);
        for (const file of model.files) {
          if (file.bundle !== i) continue;
          const grow = 1 - (1 - packed) * (0.08 + 0.2 * noise(file.seed + 7));
          const dx = (1 - packed) * (noise(file.seed + 13) - 0.5) * 0.2 * slot.w;
          const dz = (1 - packed) * (noise(file.seed + 29) - 0.5) * 0.2 * slot.d;
          const box: Box = {
            ...place(slot, -1, gap + slot.h * file.from * loose, gap + slot.h * file.to * loose, grow, dx, dz),
            look: "tile",
            alpha: 1,
          };
          if (t >= file.arrives) boxes.push(box);
          else if (t > file.arrives - FLIGHT) fliers.push({ box, p: (t - (file.arrives - FLIGHT)) / FLIGHT, seed: file.seed });
        }
        return;
      }

      const page = i < 3 ? { index: i, drawn: done ? 1 : clamp((t - S.pages - 700 - i * 650) / 1300) } : undefined;
      if (scan !== null && scan > whole.min[0] && scan < whole.max[0]) {
        // The scan is partway across: checked on one side, not yet on the other.
        boxes.push({ min: whole.min, max: [scan, whole.max[1], whole.max[2]], look: "ink", alpha: 1 });
        boxes.push({ min: [scan, whole.min[1], whole.min[2]], max: whole.max, look: "outline", alpha: 1 });
      } else {
        const checked = t >= S.pages || (scan !== null && scan >= whole.max[0]);
        boxes.push({ ...whole, look: checked ? "ink" : "outline", alpha: 1, page: checked ? page : undefined });
      }
    });
  }

  return { ...pose, boxes, fliers, scan, plank };
}
