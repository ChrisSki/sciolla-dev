import { t, uiLocale } from "@/lib/i18n";
import type { CaseStudySection } from "@/lib/content/types";
import { XrayFrame } from "@/components/xray/XrayFrame";
import styles from "./CaseStudyContents.module.css";

/**
 * Links to each section. Where the browser supports scroll-target-group, CSS
 * marks the section in view; elsewhere it is a plain list. No JavaScript, so
 * the current section isn't announced (aria-current) for now: Chris's call.
 */
export function CaseStudyContents({
  sections,
}: {
  sections: CaseStudySection[];
}) {
  const labelId = "case-study-contents";
  return (
    <XrayFrame
      name="CaseStudyContents"
      as="div"
      className={styles.contents}
    >
      <nav aria-labelledby={labelId} className={styles.nav}>
        <p id={labelId} className={styles.label}>
          {t(uiLocale, "caseStudy.contents")}
        </p>
        <ol className={styles.list}>
          {sections.map((section) => (
            <li key={section.anchor}>
              <a href={`#${section.anchor}`} className={styles.link}>
                {section.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </XrayFrame>
  );
}
