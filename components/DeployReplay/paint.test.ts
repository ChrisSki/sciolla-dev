import { expect, test } from "vitest";
import { launch } from "@/lib/deploy-art/launch";
import { backToFront, cameraFor, project } from "./paint";
import { buildModel, sceneAt, type Box } from "./scene";
import { END } from "./timeline";

const model = buildModel(launch);

/** The area a box takes up on screen: left, top, right, bottom. */
function area(box: Box, camera: ReturnType<typeof cameraFor>) {
  const corners = [box.min[0], box.max[0]].flatMap((x) =>
    [box.min[1], box.max[1]].flatMap((y) =>
      [box.min[2], box.max[2]].map((z) => project(camera, [x, y, z])),
    ),
  );
  const [xs, ys] = [corners.map(([x]) => x), corners.map(([, y]) => y)];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

test.each([
  ["a phone", { width: 302, height: 355 }],
  ["a desktop", { width: 1078, height: 513 }],
])("on %s, the slab never shows through the blocks in front of it", (_, size) => {
  const wrong: number[] = [];
  // Every frame at 60 a second.
  for (let t = 0; t <= END; t += 1000 / 60) {
    const frame = sceneAt(model, 1, t);
    const camera = cameraFor(frame, size);
    const drawn = backToFront(frame.boxes, camera);
    const slab = drawn.findIndex((box) => box.look === "slab");
    const [left, top, rightEdge, bottom] = area(drawn[slab], camera);
    // Seen from above, blocks on top are in front of the slab and blocks
    // underneath are behind it. Seen from below, it's the other way round.
    const fromAbove = camera.sp > 0;
    const right = drawn.every((box, i) => {
      if (i === slab) return true;
      const [l, tp, r, b] = area(box, camera);
      const clear = r < left || l > rightEdge || b < top || tp > bottom;
      return clear || i > slab === (box.min[1] > 0 === fromAbove);
    });
    if (!right) wrong.push(Math.round(t));
  }
  expect(wrong).toEqual([]);
});
