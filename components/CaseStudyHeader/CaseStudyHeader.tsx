import Link from "next/link";
import { localePath, t, type Locale } from "@/lib/i18n";
import type { CaseStudyPage } from "@/lib/content/types";
import { XrayFrame } from "@/components/xray/XrayFrame";
import styles from "./CaseStudyHeader.module.css";

/** Drawn, not a glyph, so it matches the stroke of the case study diagrams. */
const backArrow = (
  <svg
    className={styles.arrow}
    viewBox="0 0 16 16"
    width="16"
    height="16"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M13 8H3m4-4L3 8l4 4" />
  </svg>
);

/**
 * The top of a case study: a way back to the homepage's cards, the title as
 * the page's only h1, the summary, and the role, dates and stack from the CV.
 */
export function CaseStudyHeader({ locale, page }: { locale: Locale; page: CaseStudyPage }) {
  return (
    <XrayFrame name="CaseStudyHeader" as="header" className={styles.header}>
      <Link href={localePath(locale, "/#work")} className={styles.back}>
        {backArrow}
        {t(locale, "caseStudy.back")}
      </Link>
      <h1 className={styles.title}>{page.title}</h1>
      <p className={styles.summary}>{page.summary}</p>
      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt>{t(locale, "caseStudy.role")}</dt>
          <dd>{page.role}</dd>
        </div>
        <div className={styles.fact}>
          <dt>{t(locale, "caseStudy.dates")}</dt>
          <dd>{page.dates}</dd>
        </div>
        <div className={styles.fact}>
          <dt>{t(locale, "caseStudy.stack")}</dt>
          <dd>{page.stack.join(", ")}</dd>
        </div>
      </dl>
    </XrayFrame>
  );
}
