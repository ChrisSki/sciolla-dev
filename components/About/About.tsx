import { ExperienceItem } from "@/components/ExperienceItem/ExperienceItem";
import { Section } from "@/components/Section/Section";
import { TokenChip } from "@/components/xray/TokenChip";
import type { Experience } from "@/lib/content/types";
import { t, type Locale } from "@/lib/i18n";
import styles from "./About.module.css";

export function About({
  locale,
  title,
  intro,
  experience,
}: {
  locale: Locale;
  title: string;
  intro: string;
  experience: Experience[];
}) {
  return (
    <Section id="about" title={title} intro={intro}>
      <div className={styles.items}>
        {experience.map((item) => (
          <ExperienceItem key={item.name} experience={item} />
        ))}
        <TokenChip label="color.body · #555555" className={styles.bodyChip} />
      </div>
      <a href="/chris-sciolla-cv.pdf" download className={styles.cv}>
        {t(locale, "about.downloadCv")}
      </a>
    </Section>
  );
}
