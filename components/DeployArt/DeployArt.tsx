"use client";

import { deployGrid } from "@/lib/deploy-art/xorshift";
import { t, uiLocale } from "@/lib/i18n";
import { useDeploy } from "./DeployProvider";
import styles from "./DeployArt.module.css";

export function DeployArt() {
  const { hash, next } = useDeploy();

  return (
    <>
      <div aria-hidden="true" className={styles.grid}>
        {deployGrid(hash).map((kind, i) => (
          <span key={i} className={`${styles.cell} ${styles[kind]}`} />
        ))}
      </div>
      <div className={styles.footer}>
        {/* Announced when Next deploy changes it; the grid itself is decorative. */}
        <p aria-live="polite" className={styles.commit}>
          {t(uiLocale, "lab.deploy.commit")} <span className={styles.hash}>{hash}</span>
        </p>
        <button type="button" onClick={next} className={styles.button}>
          {t(uiLocale, "lab.deploy.next")} <span aria-hidden="true">→</span>
        </button>
      </div>
    </>
  );
}
