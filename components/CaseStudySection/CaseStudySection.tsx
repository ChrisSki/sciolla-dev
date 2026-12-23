import { PortableText, toPlainText, type PortableTextComponents } from "next-sanity";
import { t, type Locale } from "@/lib/i18n";
import type { CaseStudySection as Section, CodeSnippet } from "@/lib/content/types";
import { CaseStudyDiagram } from "@/components/CaseStudyDiagram/CaseStudyDiagram";
import { CodeBlock } from "@/components/CodeBlock/CodeBlock";
import { XrayFrame } from "@/components/xray/XrayFrame";
import styles from "./CaseStudySection.module.css";

/** A note Chris still has to write, kept visible until he does. */
function isPlaceholder(paragraph: string): boolean {
  return paragraph.startsWith("[Chris:");
}

const bodyComponents = (locale: Locale): PortableTextComponents => ({
  block: {
    normal: ({ children, value }) => {
      const text = toPlainText(value);
      // Studio keeps an empty line as an empty paragraph.
      if (!text.trim()) return null;
      return <p className={isPlaceholder(text) ? styles.placeholder : undefined}>{children}</p>;
    },
  },
  types: {
    code: ({ value }: { value: CodeSnippet }) =>
      value.code ? (
        <CodeBlock locale={locale} code={value.code} language={value.language ?? "text"} />
      ) : null,
  },
});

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
        <PortableText value={section.body} components={bodyComponents(locale)} />
      </div>
      {section.diagram ? <CaseStudyDiagram locale={locale} kind={section.diagram} /> : null}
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
