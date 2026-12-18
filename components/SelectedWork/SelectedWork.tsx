import { CaseStudyCard } from "@/components/CaseStudyCard/CaseStudyCard";
import { Section } from "@/components/Section/Section";
import { TokenChip } from "@/components/xray/TokenChip";
import type { CaseStudy } from "@/lib/content/types";
import { t, uiLocale } from "@/lib/i18n";
import styles from "./SelectedWork.module.css";

export function SelectedWork({ caseStudies }: { caseStudies: CaseStudy[] }) {
  return (
    <Section id="work" title={t(uiLocale, "work.title")}>
      <div className={styles.cards}>
        {caseStudies.map((caseStudy) => (
          <CaseStudyCard key={caseStudy.anchor} caseStudy={caseStudy} />
        ))}
      </div>
      <TokenChip label="space.section · 64–112" className={styles.spaceChip} />
    </Section>
  );
}
