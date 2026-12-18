import { XrayFrame } from "@/components/xray/XrayFrame";
import type { Experience } from "@/lib/content/types";
import styles from "./ExperienceItem.module.css";

export function ExperienceItem({ experience }: { experience: Experience }) {
  return (
    <XrayFrame name="ExperienceItem" as="article" className={styles.item}>
      <p className={styles.years}>{experience.years}</p>
      <div className={styles.text}>
        <h3 className={styles.name}>{experience.name}</h3>
        <p className={styles.role}>{experience.role}</p>
        <p className={styles.body}>{experience.body}</p>
      </div>
    </XrayFrame>
  );
}
