// One real production deploy of this site, replayed by the Lab: the launch, on
// 2026-12-21 (commit 3d7ce7f). Nothing here is estimated.
// - Stage ends: Vercel's build log, in ms since the deploy was created.
// - Files: the app's source files in that commit, without tests, in bytes.
// - Bundles: the JS and CSS the homepage loads, gzipped, in bytes, from
//   building the same commit again. Vercel doesn't log them.
// Not recorded, so never shown as fact: which file went into which bundle,
// which bundle draws which page, and how long the swap took (it's instant).

export type DeployRecording = {
  stageEnds: {
    clone: number;
    install: number;
    compile: number;
    types: number;
    pages: number;
    upload: number;
  };
  files: number[];
  bundles: number[];
};

export const launch: DeployRecording = {
  stageEnds: {
    clone: 3864,
    install: 5221,
    compile: 7017,
    types: 10135,
    pages: 11944,
    upload: 16361,
  },
  files: [
    6711, 4969, 4104, 3581, 3569, 3500, 3443, 2948, 2812, 2606, 2587, 2535, 2272, 2137, 2124, 2103,
    2027, 1926, 1903, 1746, 1661, 1616, 1608, 1575, 1564, 1557, 1487, 1420, 1384, 1376, 1365, 1363,
    1359, 1343, 1281, 1265, 1249, 1212, 1188, 1175, 1165, 1153, 1106, 1102, 1094, 1093, 1028, 1005,
    999, 999, 998, 995, 969, 964, 936, 892, 866, 836, 771, 765, 764, 762, 761, 735, 731, 730, 724,
    722, 721, 710, 693, 648, 629, 592, 592, 567, 547, 541, 511, 506, 482, 480, 466, 460, 458, 448,
    431, 405, 393, 336, 321, 286, 284, 275, 274, 258, 249, 241, 212, 110, 60,
  ],
  bundles: [65695, 45306, 39373, 10012, 8327, 4329, 4158, 3625, 3594, 2833, 2654, 2652, 680],
};
