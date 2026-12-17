"use client";

import { t, uiLocale } from "@/lib/i18n";
import { ContentPanel } from "./ContentPanel";
import { TokenSwatches } from "./TokenSwatches";
import { XrayFrame } from "./XrayFrame";
import { LAYERS, useXray } from "./XrayProvider";
import styles from "./XrayToggle.module.css";

export function XrayToggle({ headline }: { headline: string }) {
  const { layer, setLayer } = useXray();

  return (
    <XrayFrame name="XrayToggle" className={styles.panel}>
      <div className={styles.header}>
        <p className={styles.title}>{t(uiLocale, "xray.title")}</p>
        <p className={styles.hint}>{t(uiLocale, "xray.hint")}</p>
      </div>
      <div
        role="group"
        aria-label={t(uiLocale, "xray.groupLabel")}
        className={styles.buttons}
      >
        {LAYERS.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={layer === option}
            data-layer={option}
            className={styles.button}
            onClick={() => setLayer(option)}
          >
            <span className={styles.dot} aria-hidden="true" />
            {t(uiLocale, `xray.layer.${option}`)}
          </button>
        ))}
      </div>
      <TokenSwatches />
      <ContentPanel headline={headline} />
    </XrayFrame>
  );
}
