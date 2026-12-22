import { drawPage, PAGE, type Pen } from "./pages";
import type { Box, Frame, Look, Vec3 } from "./scene";

// Draws a frame on a canvas. The camera is orthographic and every box is
// axis-aligned in the same space, so a face is a parallelogram and a page can
// be mapped onto one with a plain 2D transform.

export type Theme = { ink: string; paper: string; font: string };
export type Size = { width: number; height: number };
type Camera = { cx: number; cy: number; scale: number; sa: number; ca: number; sp: number; cp: number };
type Point = [number, number];

const ELEVATION = 32;
const RADIANS = Math.PI / 180;

const FACES: Record<Look, { fill: [string, string, string]; stroke: string; weight: number }> = {
  // Fill by the axis a face points along: x, y, z.
  ink: { fill: ["#2e2e2e", "#0a0a0a", "#1b1b1b"], stroke: "rgb(255 255 255 / 0.32)", weight: 1 },
  outline: { fill: ["#ececec", "#ffffff", "#f6f6f6"], stroke: "#0a0a0a", weight: 1.25 },
  tile: { fill: ["#ececec", "#ffffff", "#f6f6f6"], stroke: "#0a0a0a", weight: 0.75 },
  ghost: { fill: ["#ffffff", "#ffffff", "#ffffff"], stroke: "#8a8a8a", weight: 1 },
  slab: { fill: ["#dedede", "#f5f5f5", "#e8e8e8"], stroke: "#0a0a0a", weight: 1.25 },
};

export function cameraFor(frame: Frame, { width, height }: Size): Camera {
  // A wide stage shows the plank side-on. A narrow one turns it into the
  // picture, so it still fills the space.
  const wide = width / height > 1.5;
  const yaw = (wide ? 20 : 58) * frame.turn * RADIANS;
  const pitch = (ELEVATION + frame.tilt) * RADIANS;
  const [length, , depth] = frame.plank;
  const span = Math.abs(Math.cos(wide ? 20 * RADIANS : 58 * RADIANS)) * length * 2 + depth * 2 * (wide ? 0.34 : 0.85);
  const scale = Math.min(width / (span + 1.5), height / (wide ? 11 : 15.5)) * frame.zoom;
  const sa0 = Math.sin(yaw);
  const ca0 = Math.cos(yaw);
  // Keep the focus point in the middle.
  const [fx, fy] = frame.focus;
  return {
    cx: width / 2 - scale * fx * ca0,
    cy: height / 2 + scale * (fy * Math.cos(pitch) + fx * sa0 * Math.sin(pitch)),
    scale,
    sa: Math.sin(yaw),
    ca: Math.cos(yaw),
    sp: Math.sin(pitch),
    cp: Math.cos(pitch),
  };
}

/** A point in the model to a point on screen. */
export function project(c: Camera, [x, y, z]: Vec3): Point {
  const z1 = -x * c.sa + z * c.ca;
  return [c.cx + c.scale * (x * c.ca + z * c.sa), c.cy - c.scale * (y * c.cp - z1 * c.sp)];
}

/** How far each model axis points toward the viewer. */
const toward = (c: Camera): Vec3 => [-c.sa * c.cp, c.sp, c.ca * c.cp];

/**
 * Back to front. Two boxes that don't overlap are split by a plane on some
 * axis, and the one on the viewer's side of it can't be covered by the other.
 * If two axes disagree, neither covers the other and their order is left open:
 * picking one anyway can make a loop, which puts other boxes out of order too.
 */
export function backToFront(boxes: Box[], c: Camera): Box[] {
  const depth = toward(c);
  const bounds = boxes.map((box) => {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (let corner = 0; corner < 8; corner++) {
      const [x, y] = project(c, [
        corner & 1 ? box.max[0] : box.min[0],
        corner & 2 ? box.max[1] : box.min[1],
        corner & 4 ? box.max[2] : box.min[2],
      ]);
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
    return [x0, y0, x1, y1];
  });

  const isBehind = (a: number, b: number) => {
    const [A, B] = [bounds[a], bounds[b]];
    if (A[2] < B[0] || B[2] < A[0] || A[3] < B[1] || B[3] < A[1]) return false;
    let behind = false;
    for (let axis = 0; axis < 3; axis++) {
      if (Math.abs(depth[axis]) < 0.001) continue;
      const aBelow = boxes[a].max[axis] <= boxes[b].min[axis] + 1e-6;
      const bBelow = boxes[b].max[axis] <= boxes[a].min[axis] + 1e-6;
      if (!aBelow && !bBelow) continue;
      // In front on any axis, so b can't cover it, whatever the others say.
      if (aBelow !== depth[axis] > 0) return false;
      behind = true;
    }
    return behind;
  };

  const order: Box[] = [];
  const state = new Uint8Array(boxes.length);
  const visit = (i: number) => {
    if (state[i]) return;
    state[i] = 1;
    for (let j = 0; j < boxes.length; j++) if (!state[j] && isBehind(j, i)) visit(j);
    order.push(boxes[i]);
  };
  for (let i = 0; i < boxes.length; i++) visit(i);
  return order;
}

function drawBox(context: CanvasRenderingContext2D, c: Camera, box: Box, pen: Pen, shift: Point = [0, 0]) {
  const depth = toward(c);
  const style = FACES[box.look];
  const { min, max } = box;
  context.save();
  context.translate(shift[0], shift[1]);
  context.globalAlpha = box.alpha;
  context.lineWidth = style.weight;
  context.strokeStyle = style.stroke;

  for (let axis = 0; axis < 3; axis++) {
    if (Math.abs(depth[axis]) < 0.001) continue;
    // The face on this axis that points at the viewer.
    const at = depth[axis] > 0 ? max[axis] : min[axis];
    const [u, v] = [(axis + 1) % 3, (axis + 2) % 3];
    const corner = (a: number, b: number): Vec3 => {
      const point: Vec3 = [0, 0, 0];
      point[axis] = at;
      point[u] = a;
      point[v] = b;
      return point;
    };
    const corners = [corner(min[u], min[v]), corner(max[u], min[v]), corner(max[u], max[v]), corner(min[u], max[v])];
    context.beginPath();
    corners.forEach((point, i) => {
      const [x, y] = project(c, point);
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.fillStyle = style.fill[axis];
    context.fill();
    context.stroke();
  }

  // A page, on the face pointing away from the slab.
  const onTop = min[1] >= 0;
  if (box.page && box.page.drawn > 0 && box.look === "ink" && (onTop ? depth[1] > 0 : depth[1] < 0)) {
    const inset = 0.18;
    const y = onTop ? max[1] : min[1];
    const [left, right] = [min[0] + inset, max[0] - inset];
    const [head, foot] = onTop ? [min[2] + inset, max[2] - inset] : [max[2] - inset, min[2] + inset];
    const origin = project(c, [left, y, head]);
    const across = project(c, [right, y, head]);
    const down = project(c, [left, y, foot]);
    context.transform(
      (across[0] - origin[0]) / PAGE.width,
      (across[1] - origin[1]) / PAGE.width,
      (down[0] - origin[0]) / PAGE.height,
      (down[1] - origin[1]) / PAGE.height,
      origin[0],
      origin[1],
    );
    drawPage(pen, box.page.index, box.page.drawn);
  }
  context.restore();
}

const noise = (n: number) => {
  const s = Math.sin(n * 91.7 + 47.3) * 43758.5453;
  return s - Math.floor(s);
};

/** Paints `frame`. The context is expected to be scaled to CSS pixels. */
export function paint(context: CanvasRenderingContext2D, frame: Frame, size: Size, theme: Theme) {
  const c = cameraFor(frame, size);
  const pen: Pen = { context, ink: theme.ink, paper: theme.paper, gray: "#c9c9c9", font: theme.font };
  context.lineJoin = "round";

  for (const box of backToFront(frame.boxes, c)) drawBox(context, c, box, pen);

  // Files stream in from the left and arc down onto their pile.
  for (const { box, p, seed } of frame.fliers) {
    const eased = 1 - (1 - p) ** 3;
    const [x, y] = project(c, [
      (box.min[0] + box.max[0]) / 2,
      (box.min[1] + box.max[1]) / 2,
      (box.min[2] + box.max[2]) / 2,
    ]);
    const from: Point = [-40, y - size.height * (0.1 + 0.3 * noise(seed))];
    const shift: Point = [
      (from[0] - x) * (1 - eased),
      (from[1] - y) * (1 - eased) - Math.sin(Math.PI * eased) * 36,
    ];
    drawBox(context, c, { ...box, alpha: Math.min(1, p * 5) }, pen, shift);
  }

  // The checking scan: a gate that sweeps across the new version.
  if (frame.scan !== null) {
    const [near, far] = [-frame.plank[1], -4.6];
    const reach = frame.plank[2] + 0.4;
    const gate: Vec3[] = [
      [frame.scan, near, -reach], [frame.scan, near, reach], [frame.scan, far, reach], [frame.scan, far, -reach],
    ];
    context.beginPath();
    gate.forEach((point, i) => {
      const [x, y] = project(c, point);
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    });
    context.closePath();
    context.fillStyle = "rgb(10 10 10 / 0.06)";
    context.fill();
    context.lineWidth = 1.25;
    context.strokeStyle = theme.ink;
    context.stroke();
  }
}
