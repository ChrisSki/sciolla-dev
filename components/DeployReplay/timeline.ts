import type { DeployRecording } from "@/lib/deploy-art/launch";

// The replay's beats, in order, and how long each plays for. Playback is paced
// to be followed; the clock shows the real time (see realMs).
export const BEATS = ["code", "compile", "check", "pages", "upload", "live"] as const;
export type Beat = (typeof BEATS)[number];

export const LENGTH: Record<Beat, number> = {
  code: 3000,
  compile: 1900,
  check: 2800,
  pages: 3400,
  upload: 2800,
  live: 1900,
};

export const START = {} as Record<Beat, number>;
let total = 0;
for (const beat of BEATS) {
  START[beat] = total;
  total += LENGTH[beat];
}
export const END = total;

/** The beat playing at `t` ms, and how far through it is, from 0 to 1. */
export function beatAt(t: number): { beat: Beat; k: number } {
  for (const beat of BEATS) {
    if (t < START[beat] + LENGTH[beat]) {
      return { beat, k: Math.max(0, (t - START[beat]) / LENGTH[beat]) };
    }
  }
  return { beat: "live", k: 1 };
}

/**
 * The real time of the deploy at playback time `t`. Each beat spans one
 * recorded stage. The swap took no measurable time, so the clock stops for it.
 */
export function realMs(t: number, { stageEnds }: DeployRecording): number {
  const { beat, k } = beatAt(t);
  const span: Record<Beat, [number, number]> = {
    code: [0, stageEnds.install],
    compile: [stageEnds.install, stageEnds.compile],
    check: [stageEnds.compile, stageEnds.types],
    pages: [stageEnds.types, stageEnds.pages],
    upload: [stageEnds.pages, stageEnds.upload],
    live: [stageEnds.upload, stageEnds.upload],
  };
  const [from, to] = span[beat];
  return from + (to - from) * k;
}
