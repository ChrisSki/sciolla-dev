"use client";

import { useMemo, useState, type CSSProperties, type MouseEvent } from "react";
import { t as translate, uiLocale, type MessageId } from "@/lib/i18n";
import type { FileKind, RepoMap } from "@/lib/repo-map/repo-map";
import { reachOf } from "./reach";
import { treemap } from "./treemap";
import styles from "./BlastRadius.module.css";

const t = (id: MessageId, vars?: Record<string, string>) => translate(uiLocale, id, vars);

const KINDS: FileKind[] = ["component", "test", "logic", "style"];
/** About the shape of a group on screen, so its blocks come out near square. */
const BOX = { width: 0.65, height: 1 };
/** Shades run out here; anything further away shares the last one. */
const MAX_STEP = 4;

const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);
const percent = (share: number) => `${(share * 100).toFixed(3)}%`;

/**
 * Every source file as a block, sized by its lines and grouped by kind. Pick
 * one and the files a change to it can reach darken, nearest first.
 */
export function BlastRadius({
  map,
  examples,
}: {
  map: RepoMap;
  /** Paths offered as buttons. The first is shown to begin with. */
  examples: string[];
}) {
  const [picked, setPicked] = useState(() => map.files.findIndex((file) => file.path === examples[0]));
  // Counts picks. Each one restarts the wave; at 0 the map is simply drawn.
  const [wave, setWave] = useState(0);

  const groups = useMemo(() => layOut(map), [map]);
  const reach = useMemo(() => reachOf(map.links, picked), [map, picked]);
  const tests = [...reach.keys()].filter((i) => i !== picked && map.files[i].kind === "test").length;

  const pick = (index: number) => {
    setPicked(index);
    setWave(wave + 1);
  };
  const pickPath = (path: string) => pick(map.files.findIndex((file) => file.path === path));
  const onMapClick = (event: MouseEvent) => {
    const index = (event.target as HTMLElement).dataset.file;
    if (index) pick(Number(index));
  };

  const { path } = map.files[picked];
  const shared = map.files.filter((file) => nameOf(file.path) === nameOf(path)).length > 1;

  return (
    <div className={styles.radius}>
      <div className={styles.controls}>
        {examples.map((example) => (
          <button
            key={example}
            type="button"
            className={styles.example}
            aria-pressed={example === path}
            onClick={() => pickPath(example)}
          >
            {nameOf(example)}
          </button>
        ))}
      </div>

      <div
        key={wave}
        role="img"
        aria-label={t("lab.radius.picture", {
          shares: groups.map(({ kind, share }) => `${t(`lab.radius.${kind}`)} ${Math.round(share * 100)}%`).join(", "),
        })}
        className={wave ? `${styles.map} ${styles.wave}` : styles.map}
        onClick={onMapClick}
      >
        {/* Rows only show on phones, each as tall as its files need. */}
        {[groups.slice(0, 2), groups.slice(2)].map((row) => (
          <div
            key={row[0].kind}
            className={styles.row}
            style={{ "--row-share": (row[0].share + row[1].share).toFixed(4) } as CSSProperties}
          >
            {row.map(({ kind, share, blocks }) => (
              <div
                key={kind}
                className={styles.group}
                style={{ "--share": share.toFixed(4) } as CSSProperties}
              >
                <p className={styles.label}>
                  {t(`lab.radius.${kind}`)} <span className={styles.share}>{Math.round(share * 100)}%</span>
                </p>
                <div className={styles.blocks}>
                  {blocks.map(({ index, x, y, width, height }) => {
                    const step = reach.get(index);
                    return (
                      <span
                        key={index}
                        title={map.files[index].path}
                        data-file={index}
                        data-step={step === undefined ? undefined : Math.min(step, MAX_STEP)}
                        className={styles.block}
                        style={{ left: percent(x), top: percent(y), width: percent(width), height: percent(height) }}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      <p className={styles.caption} aria-live="polite">
        {t(reach.size === 1 ? "lab.radius.none" : reach.size === 2 ? "lab.radius.one" : "lab.radius.many", {
          file: shared ? path : nameOf(path),
          count: String(reach.size - 1),
          tests: String(tests),
        })}
      </p>
    </div>
  );
}

/** Groups the files by kind and places each one, as shares of its group. */
function layOut({ files }: RepoMap) {
  const total = files.reduce((sum, file) => sum + file.lines, 0);
  return KINDS.map((kind) => {
    const members = files
      .map((file, index) => ({ ...file, index }))
      .filter((file) => file.kind === kind)
      .sort((a, b) => b.lines - a.lines);
    const blocks = treemap(members.map((file) => file.lines), BOX);
    return {
      kind,
      share: members.reduce((sum, file) => sum + file.lines, 0) / total,
      blocks: blocks.map(({ x, y, width, height }, i) => ({
        index: members[i].index,
        x: x / BOX.width,
        y: y / BOX.height,
        width: width / BOX.width,
        height: height / BOX.height,
      })),
    };
  });
}
