import type { CaseStudyDiagram as Kind } from "@/lib/content/types";
import { t, type Locale } from "@/lib/i18n";
import { XrayFrame } from "@/components/xray/XrayFrame";
import { DIAGRAMS } from "./diagrams";
import styles from "./CaseStudyDiagram.module.css";

const WIDTH = 440;

/**
 * A redrawn diagram in a figure. The SVG is an image named by its title and
 * described by its desc; the caption shows the title to everyone.
 */
export function CaseStudyDiagram({ locale, kind }: { locale: Locale; kind: Kind }) {
  const { height, drawing } = DIAGRAMS[kind];
  const title = t(locale, `diagram.${kind}.title`);
  const titleId = `diagram-${kind}-title`;
  const descId = `diagram-${kind}-desc`;
  return (
    <XrayFrame
      name="CaseStudyDiagram"
      variant={kind}
      as="div"
      className={styles.diagram}
    >
      <figure className={styles.figure}>
        <div className={styles.panel}>
          <svg
            role="img"
            aria-labelledby={titleId}
            aria-describedby={descId}
            viewBox={`0 0 ${WIDTH} ${height}`}
            className={styles.svg}
          >
            <title id={titleId}>{title}</title>
            <desc id={descId}>{t(locale, `diagram.${kind}.description`)}</desc>
            {drawing((id) => t(locale, `diagram.label.${id}`))}
          </svg>
        </div>
        <figcaption className={styles.caption}>{title}</figcaption>
      </figure>
    </XrayFrame>
  );
}
