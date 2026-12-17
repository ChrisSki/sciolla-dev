"use client";

import { useXray } from "@/components/xray/XrayProvider";
import styles from "./Hero.module.css";

/**
 * The hero h1. Shows the Content layer's local edit when there is one; a
 * blank edit falls back to the CMS headline so the page keeps its heading.
 */
export function HeroHeadline({ headline }: { headline: string }) {
  const { headlineOverride } = useXray();
  return <h1 className={styles.headline}>{headlineOverride || headline}</h1>;
}
