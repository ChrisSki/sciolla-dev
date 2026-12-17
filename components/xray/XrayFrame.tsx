import type { HTMLAttributes, ReactNode } from "react";
import { XrayTag } from "./XrayTag";
import styles from "./XrayFrame.module.css";

type FrameElement = "header" | "section" | "footer" | "div" | "article";

type XrayFrameProps = HTMLAttributes<HTMLElement> & {
  /** The component's exact name, so the overlay and the code agree. */
  name: string;
  variant?: string;
  as?: FrameElement;
  children: ReactNode;
};

/**
 * Renders a component's real root element and marks it for X-ray. The tag is
 * a child of that element; nothing else is rendered twice.
 */
export function XrayFrame({
  name,
  variant,
  as: Element = "div",
  className,
  children,
  ...rest
}: XrayFrameProps) {
  const label = variant ? `<${name} variant="${variant}" />` : `<${name} />`;
  return (
    <Element
      {...rest}
      data-xray-component={name}
      className={className ? `${styles.frame} ${className}` : styles.frame}
    >
      {children}
      <XrayTag label={label} />
    </Element>
  );
}
