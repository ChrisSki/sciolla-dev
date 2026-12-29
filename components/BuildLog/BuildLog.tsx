import { LogEntry } from "@/components/LogEntry/LogEntry";
import { Section } from "@/components/Section/Section";
import { TokenChip } from "@/components/xray/TokenChip";
import type { BuildLogEntry } from "@/lib/content/types";
import { t, type Locale } from "@/lib/i18n";
import styles from "./BuildLog.module.css";

export function BuildLog({
  locale,
  title,
  intro,
  entries,
  repoUrl,
}: {
  locale: Locale;
  title: string;
  intro: string;
  entries: BuildLogEntry[];
  repoUrl: string;
}) {
  return (
    <Section id="build-log" title={title} intro={intro}>
      <div className={styles.entries}>
        {entries.map((entry) => (
          <LogEntry key={`${entry.date}-${entry.title}`} locale={locale} entry={entry} />
        ))}
      </div>
      <p className={styles.repo}>
        <a href={repoUrl} className={styles.repoLink}>
          {t(locale, "buildLog.repoLink")}
        </a>
      </p>
      <TokenChip label="type.h2 · 40 / 1.1 / −2.5%" className={styles.titleChip} />
    </Section>
  );
}
