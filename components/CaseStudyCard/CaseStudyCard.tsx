import { XrayFrame } from "@/components/xray/XrayFrame";
import type { CaseStudy } from "@/lib/content/types";
import { Illustration } from "./illustrations";
import styles from "./CaseStudyCard.module.css";

/**
 * One case study on the homepage. The title is the link; its hit area is
 * stretched over the whole card, so the link's name stays just the title.
 */
export function CaseStudyCard({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <XrayFrame name="CaseStudyCard" as="article" className={styles.card}>
      <Illustration kind={caseStudy.illustration} />
      <header className={styles.header}>
        <p className={styles.meta}>
          {caseStudy.company} · {caseStudy.year}
        </p>
        <h3 className={styles.title}>
          <a href={`/work/hootsuite#${caseStudy.anchor}`} className={styles.link}>
            {caseStudy.title}
          </a>
        </h3>
      </header>
      <p className={styles.result}>{caseStudy.result}</p>
    </XrayFrame>
  );
}
