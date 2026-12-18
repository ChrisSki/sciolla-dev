// Turns a commit hash into the deploy art's 12 × 5 grid. A seeded xorshift
// picks each cell, so the same hash always draws the same grid on the server
// and in the browser. Never Math.random().

export const CELL_KINDS = [
  "ink-square",
  "outline-square",
  "gray-square",
  "ink-circle",
  "outline-circle",
] as const;

export type CellKind = (typeof CELL_KINDS)[number];

export const COLUMNS = 12;
export const ROWS = 5;

export function deployGrid(hash: string): CellKind[] {
  let seed = parseInt(hash, 16) || 1;
  const cells: CellKind[] = [];
  for (let i = 0; i < COLUMNS * ROWS; i++) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    cells.push(CELL_KINDS[Math.abs(seed) % CELL_KINDS.length]);
  }
  return cells;
}
