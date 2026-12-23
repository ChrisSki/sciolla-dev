import { t, type Locale } from "@/lib/i18n";
import type { CaseStudySection } from "@/lib/content/types";
import { XrayFrame } from "@/components/xray/XrayFrame";
import { SectionLinks } from "./SectionLinks";
import styles from "./CaseStudyContents.module.css";

/**
 * Links to each section. Only the list is a client component, and it gets only
 * the headings: the section text stays out of its props.
 */
export function CaseStudyContents({
  locale,
  sections,
}: {
  locale: Locale;
  sections: CaseStudySection[];
}) {
  const labelId = "case-study-contents";
  return (
    <XrayFrame
      name="CaseStudyContents"
      as="div"
      className={styles.contents}
    >
      <nav aria-labelledby={labelId}>
        <p id={labelId} className={styles.label}>
          {t(locale, "caseStudy.contents")}
        </p>
        <SectionLinks
          sections={sections.map(({ anchor, heading }) => ({ anchor, heading }))}
        />
      </nav>
    </XrayFrame>
  );
}
