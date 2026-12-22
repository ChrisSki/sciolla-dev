import { expect, test } from "vitest";
import { launch } from "@/lib/deploy-art/launch";
import { buildModel, sceneAt, SWAP, type Box } from "./scene";
import { BEATS, END, LENGTH, realMs, START } from "./timeline";

const model = buildModel(launch);
/** The boxes on one side of the slab. The slab itself spans both. */
const onTop = (boxes: Box[]) => boxes.filter((box) => box.min[1] > 0);
const underneath = (boxes: Box[]) => boxes.filter((box) => box.max[1] < 0);

test("a full version of the site is live at every moment of the replay", () => {
  for (let t = 0; t <= END; t += 100) {
    const { boxes } = sceneAt(model, 1, t);
    const live = t < START.live + SWAP ? onTop(boxes) : underneath(boxes);
    expect(live.filter((box) => box.look === "ink"), `at ${t} ms`).toHaveLength(launch.bundles.length);
  }
});

test("every file arrives before they're packed into bundles", () => {
  const arrived = sceneAt(model, 1, START.compile);
  expect(arrived.fliers).toHaveLength(0);
  expect(underneath(arrived.boxes)).toHaveLength(launch.files.length);
  expect(underneath(sceneAt(model, 1, START.check).boxes)).toHaveLength(launch.bundles.length);
});

test("nothing counts as checked until the scan has passed it", () => {
  const checked = (t: number) =>
    underneath(sceneAt(model, 1, t).boxes).filter((box) => box.look === "ink").length;
  const halfway = checked(START.check + LENGTH.check / 2);
  expect(checked(START.check)).toBe(0);
  expect(halfway).toBeGreaterThan(0);
  expect(halfway).toBeLessThan(launch.bundles.length);
  expect(checked(START.pages)).toBe(launch.bundles.length);
});

test("all three pages are finished before the new version is uploaded", () => {
  const pages = underneath(sceneAt(model, 1, START.upload).boxes).flatMap((box) => box.page ?? []);
  expect(pages.map((page) => page.index).sort()).toEqual([0, 1, 2]);
  expect(pages.every((page) => page.drawn === 1)).toBe(true);
});

test("the clock shows the recorded times, and stops for the swap", () => {
  const { install, compile, types, pages, upload } = launch.stageEnds;
  expect(BEATS.map((beat) => realMs(START[beat], launch))).toEqual([
    0, install, compile, types, pages, upload,
  ]);
  expect(realMs(END, launch)).toBe(upload);
});
