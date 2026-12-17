"use client";

import { isLayerOn, useXray } from "./XrayProvider";
import styles from "./TokenChip.module.css";

/**
 * An orange token label, placed by hand with a className from the parent.
 * Absolutely positioned, so it never shifts layout. Not in the DOM unless
 * the Tokens layer is on.
 */
export function TokenChip({
  label,
  className,
}: {
  label: string;
  className: string;
}) {
  const { layer } = useXray();
  if (!isLayerOn(layer, "tokens")) return null;
  return (
    <span className={`${styles.chip} ${className}`} aria-hidden="true">
      {label}
    </span>
  );
}
