import { CaseStudyCard } from "@/components/CaseStudyCard/CaseStudyCard";
import { TokenChip } from "@/components/xray/TokenChip";
import type { CaseStudy } from "@/lib/content/types";
import { t, uiLocale } from "@/lib/i18n";
import styles from "./SelectedWork.module.css";

export function SelectedWork({ caseStudies }: { caseStudies: CaseStudy[] }) {
  return (
    <section id="work" aria-labelledby="work-title" className={styles.section}>
      <h2 id="work-title" className={styles.title}>
        {t(uiLocale, "work.title")}
      </h2>
      <div className={styles.cards}>
        {caseStudies.map((caseStudy) => (
          <CaseStudyCard key={caseStudy.anchor} caseStudy={caseStudy} />
        ))}
      </div>
      <TokenChip label="space.section · 64–112" className={styles.spaceChip} />
    </section>
  );
}
