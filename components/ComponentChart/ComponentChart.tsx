import type { CSSProperties } from "react";
import { t, uiLocale } from "@/lib/i18n";
import type { MonthCount } from "./sample-data";
import styles from "./ComponentChart.module.css";

// The month is all that matters, so read it in UTC and nothing shifts it.
const monthName = new Intl.DateTimeFormat("en", { month: "short", timeZone: "UTC" });
const label = (month: string) => monthName.format(new Date(`${month}-01T00:00:00Z`));

/** Bar chart of design system components per month. The latest month is black. */
export function ComponentChart({ data }: { data: MonthCount[] }) {
  const max = Math.max(...data.map((d) => d.count));
  const summary = t(uiLocale, "lab.chart.summary", {
    values: data.map((d) => `${label(d.month)} ${d.count}`).join(", "),
  });

  return (
    // role="img" makes everything inside presentational; the name carries the values.
    <div role="img" aria-label={summary} className={styles.chart}>
      {data.map((d, i) => (
        <div
          key={d.month}
          className={styles.column}
          style={{ "--share": d.count / max } as CSSProperties}
        >
          <span className={styles.value}>{d.count}</span>
          <span className={i === data.length - 1 ? `${styles.bar} ${styles.latest}` : styles.bar} />
          <span className={styles.month}>{label(d.month)}</span>
        </div>
      ))}
    </div>
  );
}
