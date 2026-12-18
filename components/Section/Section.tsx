import type { ReactNode } from "react";
import styles from "./Section.module.css";

/**
 * A homepage section: top rule, section padding, an h2 that names the
 * section for assistive technology, and an optional intro paragraph from the
 * CMS. The id is the nav link's target.
 */
export function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  const titleId = `${id}-title`;
  return (
    <section id={id} aria-labelledby={titleId} className={styles.section}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {intro ? <p className={styles.intro}>{intro}</p> : null}
      {children}
    </section>
  );
}
