import { CaseStudyCard } from "@/components/CaseStudyCard/CaseStudyCard";
import { Section } from "@/components/Section/Section";
import { TokenChip } from "@/components/xray/TokenChip";
import type { CaseStudy } from "@/lib/content/types";
import { t, type Locale } from "@/lib/i18n";
import styles from "./SelectedWork.module.css";

export function SelectedWork({
  locale,
  caseStudies,
}: {
  locale: Locale;
  caseStudies: CaseStudy[];
}) {
  return (
    <Section id="work" title={t(locale, "work.title")}>
      <div className={styles.cards}>
        {caseStudies.map((caseStudy) => (
          <CaseStudyCard key={caseStudy.anchor} locale={locale} caseStudy={caseStudy} />
        ))}
      </div>
      <TokenChip label="space.section · 64–112" className={styles.spaceChip} />
    </Section>
  );
}
