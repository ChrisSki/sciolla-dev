/**
 * Every file a change to `start` can reach, with how many links away it is.
 * Includes `start` itself, at 0.
 */
export function reachOf(links: number[][], start: number): Map<number, number> {
  const usedBy = new Map<number, number[]>();
  for (const [from, to] of links) usedBy.set(to, [...(usedBy.get(to) ?? []), from]);

  const steps = new Map([[start, 0]]);
  // A Map can grow while it's being read, so this works outward in order.
  for (const [file, step] of steps) {
    for (const user of usedBy.get(file) ?? []) {
      if (!steps.has(user)) steps.set(user, step + 1);
    }
  }
  return steps;
}
