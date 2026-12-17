"use client";

import { t, uiLocale } from "@/lib/i18n";
import { isLayerOn, useXray } from "./XrayProvider";
import styles from "./TokenSwatches.module.css";

/** Every color.* and layer.* token in app/tokens.css, by its spec name. */
const SWATCHES = [
  "color.ink",
  "color.paper",
  "color.muted",
  "color.body",
  "color.line",
  "color.surface",
  "layer.components",
  "layer.tokens",
  "layer.content",
  "layer.content-panel",
  "layer.locale",
] as const;

/** color.ink → var(--color-ink) */
function cssVar(name: string) {
  return `var(--${name.replace(".", "-")})`;
}

export function TokenSwatches() {
  const { layer } = useXray();
  if (!isLayerOn(layer, "tokens")) return null;
  return (
    <ul
      className={styles.swatches}
      aria-label={t(uiLocale, "xray.tokens.swatchesLabel")}
    >
      {SWATCHES.map((name) => (
        <li key={name} className={styles.swatch}>
          <span
            className={styles.color}
            style={{ background: cssVar(name) }}
            aria-hidden="true"
          />
          {name}
        </li>
      ))}
    </ul>
  );
}
