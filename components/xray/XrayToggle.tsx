"use client";

import { useState } from "react";
import { t, uiLocale } from "@/lib/i18n";
import { ContentPanel } from "./ContentPanel";
import { TokenSwatches } from "./TokenSwatches";
import { XrayFrame } from "./XrayFrame";
import { LAYERS, useXray, type XrayLayer } from "./XrayProvider";
import styles from "./XrayToggle.module.css";

function announcement(layer: XrayLayer) {
  if (layer === "off") return t(uiLocale, "xray.announce.off");
  if (layer === "all") return t(uiLocale, "xray.announce.all");
  return t(uiLocale, "xray.announce.on", {
    layer: t(uiLocale, `xray.layer.${layer}`),
  });
}

export function XrayToggle({ headline }: { headline: string }) {
  const { layer, setLayer } = useXray();
  // Set only when a button is pressed, so a shared link loads silently.
  const [status, setStatus] = useState("");

  function choose(option: XrayLayer) {
    setLayer(option);
    setStatus(announcement(option));
  }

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
            onClick={() => choose(option)}
          >
            <span className={styles.dot} aria-hidden="true" />
            {t(uiLocale, `xray.layer.${option}`)}
          </button>
        ))}
      </div>
      <TokenSwatches />
      <ContentPanel headline={headline} />
      <p role="status" className={styles.visuallyHidden}>
        {status}
      </p>
    </XrayFrame>
  );
}
