import { t, type Locale } from "@/lib/i18n";
import type { CaseStudySection as Section } from "@/lib/content/types";
import { CaseStudyDiagram } from "@/components/CaseStudyDiagram/CaseStudyDiagram";
import { XrayFrame } from "@/components/xray/XrayFrame";
import styles from "./CaseStudySection.module.css";

const PARAGRAPH_BREAK = /\n\s*\n/;

/** Body text from the CMS: paragraphs are separated by blank lines. */
export function toParagraphs(body: string): string[] {
  return body
    .split(PARAGRAPH_BREAK)
    .map((p) => p.trim())
    .filter(Boolean);
}

/** A note Chris still has to write, kept visible until he does. */
function isPlaceholder(paragraph: string): boolean {
  return paragraph.startsWith("[Chris:");
}

/**
 * One section of a case study. The section carries the anchor id, so links
 * from the homepage cards and the contents list land on it.
 */
export function CaseStudySection({ locale, section }: { locale: Locale; section: Section }) {
  const titleId = `${section.anchor}-title`;
  return (
    <XrayFrame
      name="CaseStudySection"
      as="section"
      id={section.anchor}
      aria-labelledby={titleId}
      tabIndex={-1}
      className={styles.section}
    >
      <h2 id={titleId} className={styles.heading}>
        {section.heading}
      </h2>
      <div className={styles.body}>
        {toParagraphs(section.body).map((paragraph, i) => (
          <p
            key={i}
            className={isPlaceholder(paragraph) ? styles.placeholder : undefined}
          >
            {paragraph}
          </p>
        ))}
      </div>
      {section.diagram ? <CaseStudyDiagram kind={section.diagram} /> : null}
      {section.result ? (
        <p className={styles.result}>
          <span className={styles.resultLabel}>
            {t(locale, "caseStudy.result")}
          </span>
          <span>{section.result}</span>
        </p>
      ) : null}
    </XrayFrame>
  );
}
