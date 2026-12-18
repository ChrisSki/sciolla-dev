import type { ReactNode } from "react";
import { XrayFrame } from "@/components/xray/XrayFrame";
import styles from "./LabTile.module.css";

export type LabTileVariant = "slider" | "locale" | "chart" | "generative";

/** A bordered Lab card: title, one-line description, one working piece. */
export function LabTile({
  variant,
  title,
  description,
  children,
}: {
  variant: LabTileVariant;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <XrayFrame name="LabTile" variant={variant} as="article" className={styles.tile}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      {children}
    </XrayFrame>
  );
}
