"use client";

import { flushSync } from "react-dom";
import { useT } from "@/lib/i18n/MessagesProvider";
import { useXray, type XrayLayer } from "./XrayProvider";
import styles from "./XrayOffButton.module.css";

/**
 * Turns X-ray off from anywhere on the page. Fixed to the bottom of the
 * window, and only in the DOM while a layer is on.
 */
export function XrayOffButton() {
  const t = useT();
  const { layer, setLayer } = useXray();
  if (layer === "off") return null;

  function turnOff() {
    flushSync(() => setLayer("off", t("xray.announce.off")));
    // This button is gone now, so focus needs somewhere to go.
    moveFocus(layer);
  }

  return (
    <button
      type="button"
      className={styles.off}
      data-xray-off={layer}
      onClick={turnOff}
    >
      <span className={styles.dot} />
      {t("xray.turnOff")}
    </button>
  );
}

/**
 * Focuses the skill that was on if it's on screen. Otherwise focuses the
 * section being read, so the next Tab doesn't jump back to the top.
 */
function moveFocus(layer: XrayLayer) {
  const skill = document.querySelector<HTMLElement>(
    layer === "all" ? "h1 [data-layer]" : `h1 [data-layer="${layer}"]`,
  );
  if (skill) {
    const { top, bottom } = skill.getBoundingClientRect();
    if (bottom >= 0 && top < window.innerHeight) {
      skill.focus({ preventScroll: true });
      return;
    }
  }

  const section = [
    ...document.querySelectorAll<HTMLElement>("main section, footer"),
  ].find((element) => element.getBoundingClientRect().bottom > window.innerHeight / 2);
  if (!section) return;
  if (!section.hasAttribute("tabindex")) {
    section.tabIndex = -1;
    section.classList.add(styles.landing);
    section.addEventListener(
      "blur",
      () => {
        section.removeAttribute("tabindex");
        section.classList.remove(styles.landing);
      },
      { once: true },
    );
  }
  section.focus({ preventScroll: true });
}
