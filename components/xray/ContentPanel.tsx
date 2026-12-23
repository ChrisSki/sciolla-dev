"use client";

import { t, uiLocale } from "@/lib/i18n";
import { isLayerOn, useXray } from "./XrayProvider";
import styles from "./ContentPanel.module.css";

/** The pageHero schema type's fields, as sanity/schemaTypes defines them. */
const FIELDS = [
  { name: "headline", type: "string" },
  { name: "intro", type: "text" },
  { name: "skills", type: "array" },
] as const;

/**
 * The hero's CMS entry. Editing the headline changes the page locally only;
 * nothing is sent to the CMS.
 */
export function ContentPanel({ headline }: { headline: string }) {
  const { layer, headlineOverride, setHeadlineOverride } = useXray();
  if (!isLayerOn(layer, "content")) return null;

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <p className={styles.entry}>{t(uiLocale, "xray.content.entry")}</p>
        <p className={styles.type}>{t(uiLocale, "xray.content.type")}</p>
      </div>
      <label className={styles.field}>
        <span className={styles.label}>
          {t(uiLocale, "xray.content.headlineLabel")}
        </span>
        <input
          type="text"
          className={styles.input}
          value={headlineOverride ?? headline}
          onChange={(event) => setHeadlineOverride(event.target.value)}
        />
      </label>
      <dl className={styles.fields}>
        {FIELDS.map((field) => (
          <div key={field.name} className={styles.row}>
            <dt className={styles.name}>{field.name}</dt>
            <dd className={styles.fieldType}>{field.type}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
