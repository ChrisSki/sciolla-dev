import { ExperienceItem } from "@/components/ExperienceItem/ExperienceItem";
import { Section } from "@/components/Section/Section";
import { TokenChip } from "@/components/xray/TokenChip";
import type { Experience } from "@/lib/content/types";
import { t, uiLocale } from "@/lib/i18n";
import styles from "./About.module.css";

export function About({
  intro,
  experience,
}: {
  intro: string;
  experience: Experience[];
}) {
  return (
    <Section id="about" title={t(uiLocale, "about.title")} intro={intro}>
      <div className={styles.items}>
        {experience.map((item) => (
          <ExperienceItem key={item.name} experience={item} />
        ))}
        <TokenChip label="color.body · #555555" className={styles.bodyChip} />
      </div>
      <a href="/chris-sciolla-cv.pdf" download className={styles.cv}>
        {t(uiLocale, "about.downloadCv")}
      </a>
    </Section>
  );
}
