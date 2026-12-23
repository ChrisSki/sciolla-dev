"use client";

import { useEffect, useState } from "react";
import type { CaseStudySection } from "@/lib/content/types";
import styles from "./CaseStudyContents.module.css";

/**
 * The contents links, with the section being read marked. The server marks the
 * first section, which is right at the top of the page.
 */
export function SectionLinks({
  sections,
}: {
  sections: Pick<CaseStudySection, "anchor" | "heading">[];
}) {
  const [current, setCurrent] = useState(sections[0]?.anchor);

  useEffect(() => {
    const reached = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) reached.add(target.id);
          else reached.delete(target.id);
        }
        const last = sections.findLast(({ anchor }) => reached.has(anchor));
        setCurrent((last ?? sections[0]).anchor);
      },
      // Everything above the middle of the window counts as reached, however
      // far above, so a jump past a whole section can't be missed.
      { rootMargin: "100000px 0px -50% 0px" },
    );
    for (const { anchor } of sections) {
      const section = document.getElementById(anchor);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <ol className={styles.list}>
      {sections.map(({ anchor, heading }) => (
        <li key={anchor}>
          <a
            href={`#${anchor}`}
            className={styles.link}
            aria-current={anchor === current ? "location" : undefined}
          >
            {heading}
          </a>
        </li>
      ))}
    </ol>
  );
}
