export type Block = { x: number; y: number; width: number; height: number };

/**
 * Fills a box with one block per size, each block's area in proportion, kept
 * as close to square as they'll go (a squarified treemap). Sizes must be
 * sorted largest first.
 */
export function treemap(sizes: number[], box: { width: number; height: number }): Block[] {
  const scale = (box.width * box.height) / sizes.reduce((sum, size) => sum + size, 0);
  const areas = sizes.map((size) => size * scale);
  const blocks: Block[] = [];
  let { width, height } = box;
  let x = 0;
  let y = 0;

  while (blocks.length < areas.length) {
    const side = Math.min(width, height);
    // Fill a strip along the shorter side until one more makes it less square.
    let strip: number[] = [];
    let worst = Infinity;
    for (const area of areas.slice(blocks.length)) {
      const next = [...strip, area];
      const depth = next.reduce((sum, a) => sum + a, 0) / side;
      const nextWorst = Math.max(...next.map((a) => Math.max(depth ** 2 / a, a / depth ** 2)));
      if (nextWorst > worst) break;
      strip = next;
      worst = nextWorst;
    }

    const depth = strip.reduce((sum, a) => sum + a, 0) / side;
    let along = 0;
    for (const area of strip) {
      const length = area / depth;
      blocks.push(
        width < height
          ? { x: x + along, y, width: length, height: depth }
          : { x, y: y + along, width: depth, height: length },
      );
      along += length;
    }
    if (width < height) {
      y += depth;
      height -= depth;
    } else {
      x += depth;
      width -= depth;
    }
  }
  return blocks;
}
