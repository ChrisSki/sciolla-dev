import { XrayFrame } from "@/components/xray/XrayFrame";
import type { BuildLogEntry } from "@/lib/content/types";
import { t, type Locale } from "@/lib/i18n";
import styles from "./LogEntry.module.css";

// Dates are calendar days (YYYY-MM-DD). Formatting in UTC keeps the day from
// shifting with the build machine's time zone.
const formatDate = (locale: Locale, date: string) =>
  new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));

export function LogEntry({ locale, entry }: { locale: Locale; entry: BuildLogEntry }) {
  return (
    <XrayFrame name="LogEntry" as="article" className={styles.entry}>
      {entry.date ? (
        <time dateTime={entry.date} className={styles.date}>
          {formatDate(locale, entry.date)}
        </time>
      ) : (
        <span className={styles.date}>{t(locale, "buildLog.undated")}</span>
      )}
      <div className={styles.text}>
        <h3 className={styles.title}>{entry.title}</h3>
        <p className={styles.body}>{entry.body}</p>
      </div>
      <p className={styles.madeWith}>{entry.madeWith}</p>
    </XrayFrame>
  );
}
