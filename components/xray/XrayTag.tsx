"use client";

import { isLayerOn, useXray } from "./XrayProvider";
import styles from "./XrayFrame.module.css";

/** The component-name tag. Not in the DOM unless the Components layer is on. */
export function XrayTag({ label }: { label: string }) {
  const { layer } = useXray();
  if (!isLayerOn(layer, "components")) return null;
  return (
    <span className={styles.tag} aria-hidden="true">
      {label}
    </span>
  );
}
