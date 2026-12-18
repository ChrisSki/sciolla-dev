import styles from "./CaseStudyDiagram.module.css";

/*
 * Drawing primitives shared by the case study diagrams. Boxes are paper-filled
 * so arrows drawn first never show through them. Labels are centered on the
 * box; pass an array for two lines.
 */

const LINE_HEIGHT = 18;

type BoxProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string | string[];
  variant?: "stroke" | "ink" | "dashed";
  small?: boolean;
};

export function Box({ x, y, w, h, label, variant = "stroke", small }: BoxProps) {
  const lines = label === undefined ? [] : Array.isArray(label) ? label : [label];
  const cx = x + w / 2;
  const cy = y + h / 2;
  const first = cy - ((lines.length - 1) * LINE_HEIGHT) / 2;
  const boxClass =
    variant === "ink"
      ? styles.ink
      : variant === "dashed"
        ? `${styles.box} ${styles.dashed}`
        : styles.box;
  const textClass = `${small ? styles.small : styles.label}${
    variant === "ink" ? ` ${styles.inverse}` : ""
  }`;
  return (
    <g>
      <rect
        x={x + 0.75}
        y={y + 0.75}
        width={w - 1.5}
        height={h - 1.5}
        rx="6"
        className={boxClass}
      />
      {lines.length > 0 ? (
        <text className={textClass} textAnchor="middle" dominantBaseline="central">
          {lines.map((line, i) => (
            <tspan key={line} x={cx} y={first + i * LINE_HEIGHT}>
              {line}
            </tspan>
          ))}
        </text>
      ) : null}
    </g>
  );
}

/** A straight arrow, horizontal or vertical, with an open head at the end. */
export function Arrow({
  x1,
  y1,
  x2,
  y2,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}) {
  const head =
    y1 === y2
      ? `M${x2 - 6 * Math.sign(x2 - x1)} ${y2 - 4}L${x2} ${y2}L${x2 - 6 * Math.sign(x2 - x1)} ${y2 + 4}`
      : `M${x2 - 4} ${y2 - 6 * Math.sign(y2 - y1)}L${x2} ${y2}L${x2 + 4} ${y2 - 6 * Math.sign(y2 - y1)}`;
  return (
    <path d={`M${x1} ${y1}L${x2} ${y2}${head}`} className={styles.arrow} />
  );
}

/** A label with no box, centered on x. */
export function Label({ x, y, text }: { x: number; y: number; text: string }) {
  return (
    <text x={x} y={y} className={styles.small} textAnchor="middle" dominantBaseline="central">
      {text}
    </text>
  );
}
