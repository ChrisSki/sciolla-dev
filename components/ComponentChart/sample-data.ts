// Stage 1 shows the mockup's values. Stage 2 replaces these with counts
// from scripts/component-history.ts, in the same shape.
export type MonthCount = { month: string; count: number };

export const sampleData: MonthCount[] = [
  { month: "2026-05", count: 3 },
  { month: "2026-06", count: 5 },
  { month: "2026-07", count: 8 },
  { month: "2026-08", count: 8 },
  { month: "2026-09", count: 12 },
  { month: "2026-10", count: 15 },
  { month: "2026-11", count: 19 },
  { month: "2026-12", count: 22 },
];
