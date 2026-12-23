import { ContentTag } from "@/components/xray/ContentTag";
import { XrayFrame } from "@/components/xray/XrayFrame";
import { localePath, type Locale } from "@/lib/i18n";
import type { CaseStudy } from "@/lib/content/types";
import { Illustration } from "./illustrations";
import styles from "./CaseStudyCard.module.css";
import Link from "next/link";

/**
 * One case study on the homepage. The title is the link; its hit area is
 * stretched over the whole card, so the link's name stays just the title.
 */
export function CaseStudyCard({ locale, caseStudy }: { locale: Locale; caseStudy: CaseStudy }) {
  return (
    <XrayFrame name="CaseStudyCard" as="article" className={styles.card}>
      <Illustration kind={caseStudy.illustration} />
      <header className={styles.header}>
        <p className={styles.meta}>
          {caseStudy.company} · {caseStudy.year}
        </p>
        <h3 className={styles.title}>
          <Link href={localePath(locale, `/work/hootsuite#${caseStudy.anchor}`)} className={styles.link}>
            {caseStudy.title}
          </Link>
        </h3>
      </header>
      <p className={styles.result}>
        {caseStudy.result}
        <ContentTag field="result" type="text" />
      </p>
    </XrayFrame>
  );
}
