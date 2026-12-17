"use client";

import { isLayerOn, useXray } from "@/components/xray/XrayProvider";
import { pseudo } from "@/lib/i18n/pseudo";
import { t, uiLocale } from "@/lib/i18n";
import styles from "./Hero.module.css";

/**
 * The hero h1. Shows the Content layer's local edit when there is one; a
 * blank edit falls back to the CMS headline so the page keeps its heading.
 * The Locale layer runs it through the en-XA pseudo-locale.
 */
export function HeroHeadline({ headline }: { headline: string }) {
  const { layer, headlineOverride } = useXray();
  const text = headlineOverride || headline;
  const pseudoOn = isLayerOn(layer, "locale");

  return (
    <div className={styles.headlineWrap}>
      <h1 className={styles.headline} lang={pseudoOn ? "en-XA" : undefined}>
        {pseudoOn ? pseudo(text) : text}
      </h1>
      {pseudoOn ? (
        <span className={styles.localeTag} aria-hidden="true">
          {t(uiLocale, "xray.locale.tag")}
        </span>
      ) : null}
    </div>
  );
}
