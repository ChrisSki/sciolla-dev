"use client";

import { useId, useState, type FormEvent } from "react";
import { t, uiLocale } from "@/lib/i18n";
import styles from "./DesignToLive.module.css";

// The demo form never sends anything, and pressing Subscribe shows no
// success state: it must not look like it collected an email.
function ignoreSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}

/**
 * A live newsletter signup under a wireframe of the same layout. The range
 * input sets where the split falls: wireframe to the left, live to the right.
 */
export function DesignToLive() {
  const [split, setSplit] = useState(50);
  const sliderId = useId();
  const emailId = useId();

  return (
    <div>
      <div className={styles.stage}>
        <form className={styles.live} onSubmit={ignoreSubmit}>
          <p className={styles.headline}>{t(uiLocale, "lab.newsletter.title")}</p>
          <div className={styles.row}>
            <label htmlFor={emailId} className={styles.visuallyHidden}>
              {t(uiLocale, "lab.newsletter.emailLabel")}
            </label>
            <input
              id={emailId}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="you@example.com"
              className={styles.input}
            />
            <button type="submit" className={styles.button}>
              {t(uiLocale, "lab.newsletter.subscribe")}
            </button>
          </div>
        </form>
        <div
          className={styles.wireframe}
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          aria-hidden="true"
        >
          {/* Same text as the live layer, drawn as gray blocks, so each block
              is exactly the size of what it stands for. */}
          <p className={styles.headline}>
            <span className={styles.wireText}>{t(uiLocale, "lab.newsletter.title")}</span>
          </p>
          <div className={styles.row}>
            <span className={`${styles.input} ${styles.wireInput}`} />
            <span className={`${styles.button} ${styles.wireButton}`}>
              {t(uiLocale, "lab.newsletter.subscribe")}
            </span>
          </div>
        </div>
        <span
          className={styles.splitLine}
          style={{ insetInlineStart: `${split}%` }}
          aria-hidden="true"
        />
      </div>
      {/* Visible as "comp … live"; read as "comp to live". */}
      <label htmlFor={sliderId} className={styles.ends}>
        <span>{t(uiLocale, "lab.slider.comp")}</span>{" "}
        <span className={styles.visuallyHidden}>{t(uiLocale, "lab.slider.to")}</span>{" "}
        <span>{t(uiLocale, "lab.slider.live")}</span>
      </label>
      <input
        id={sliderId}
        type="range"
        min={0}
        max={100}
        value={split}
        onChange={(event) => setSplit(Number(event.target.value))}
        className={styles.slider}
      />
    </div>
  );
}
