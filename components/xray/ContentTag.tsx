"use client";

import { isLayerOn, useXray } from "./XrayProvider";
import styles from "./ContentTag.module.css";

/**
 * Names the CMS field its parent's text comes from, and outlines the parent.
 * Both sit over the page, so they never shift layout. The parent needs
 * position: relative. Not in the DOM unless the Content layer is on.
 */
export function ContentTag({ field, type }: { field: string; type: string }) {
  const { layer } = useXray();
  if (!isLayerOn(layer, "content")) return null;
  return (
    <span className={styles.tag} aria-hidden="true">
      {field} · {type}
    </span>
  );
}
