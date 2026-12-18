import type { CaseStudyIllustration } from "@/lib/content/types";
import styles from "./CaseStudyCard.module.css";

/*
 * Black-and-white drawings for each case study card, redrawn from the mockup.
 * Decorative only: the card's title and result say the same thing in words.
 * Each drawing fits a 320 × 144 box; the panel's padding frames it.
 */

function Components() {
  return (
    <>
      <rect x="0" y="0" width="100" height="67" rx="6" className={styles.ink} />
      <rect x="111" y="0.75" width="98.5" height="65.5" rx="6" className={styles.stroke} />
      <rect x="220" y="0" width="100" height="67" rx="6" className={styles.gray} />
      <rect x="0.75" y="77.75" width="98.5" height="65.5" rx="32.75" className={styles.stroke} />
      <rect x="110" y="77" width="100" height="67" rx="33.5" className={styles.ink} />
      <rect
        x="220.75"
        y="77.75"
        width="98.5"
        height="65.5"
        rx="6"
        className={`${styles.stroke} ${styles.dashed}`}
      />
    </>
  );
}

// Box widths are sized for 12px monospace text (7.2px per character).
const MODEL_ROWS = [
  { label: "page", x: 0, width: 50, kind: "ink" },
  { label: "hero · sections[]", x: 28, width: 143, kind: "stroke" },
  { label: "featureGrid · cta", x: 56, width: 143, kind: "stroke" },
  { label: "seo · locale", x: 56, width: 107, kind: "dashed" },
] as const;

function ContentModel() {
  return (
    <>
      {MODEL_ROWS.map((row, i) => {
        const y = i * 38;
        const boxClass =
          row.kind === "ink"
            ? styles.ink
            : row.kind === "dashed"
              ? `${styles.stroke} ${styles.dashed}`
              : styles.stroke;
        return (
          <g key={row.label}>
            <rect
              x={row.x + 0.75}
              y={y + 0.75}
              width={row.width - 1.5}
              height="28.5"
              rx="5"
              className={boxClass}
            />
            <text
              x={row.x + 10}
              y={y + 19}
              className={`${styles.mono} ${row.kind === "ink" ? styles.inverse : ""}`}
            >
              {row.label}
            </text>
          </g>
        );
      })}
    </>
  );
}

const LOCALE_ROWS = [
  { text: "Get started", code: "en" },
  { text: "Jetzt loslegen", code: "de" },
  { text: "Commencer", code: "fr" },
  { text: "始める", code: "ja" },
];

function Locales() {
  return (
    <>
      {LOCALE_ROWS.map((row, i) => {
        const y = i * 38;
        return (
          <g key={row.code}>
            <text x="0" y={y + 20} className={styles.sans}>
              {row.text}
            </text>
            <text x="320" y={y + 20} textAnchor="end" className={styles.mono}>
              {row.code}
            </text>
            {i < LOCALE_ROWS.length - 1 && (
              <line x1="0" x2="320" y1={y + 29.5} y2={y + 29.5} className={styles.rule} />
            )}
          </g>
        );
      })}
    </>
  );
}

const DRAWINGS: Record<CaseStudyIllustration, () => React.JSX.Element> = {
  components: Components,
  contentModel: ContentModel,
  locales: Locales,
};

export function Illustration({ kind }: { kind: CaseStudyIllustration }) {
  const Drawing = DRAWINGS[kind];
  return (
    <svg
      className={styles.media}
      viewBox="0 0 320 144"
      preserveAspectRatio={kind === "contentModel" ? "xMinYMid meet" : "xMidYMid meet"}
      aria-hidden="true"
      focusable="false"
    >
      <Drawing />
    </svg>
  );
}
