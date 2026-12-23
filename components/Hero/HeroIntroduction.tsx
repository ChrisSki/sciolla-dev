"use client";

import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { TokenChip } from "@/components/xray/TokenChip";
import { isLayerOn, useXray } from "@/components/xray/XrayProvider";
import type { HeroSkill, PageHero } from "@/lib/content/types";
import { t, uiLocale } from "@/lib/i18n";
import { pseudo } from "@/lib/i18n/pseudo";
import { findSkills } from "./headline";
import styles from "./Hero.module.css";

/**
 * The headline and intro, which are also the X-ray controls. Each skill named
 * in the headline is a button that turns on its layer, and while it's on the
 * intro makes way for that skill's proof.
 *
 * The h1 shows the Content layer's local edit when there is one; a blank edit
 * falls back to the CMS headline so the page keeps its heading. An edit can
 * remove the skill buttons, so the off button always shows with a layer on.
 */
export function HeroIntroduction({ hero }: { hero: PageHero }) {
  const { layer, setLayer, headlineOverride } = useXray();
  const headline = useRef<HTMLHeadingElement>(null);
  // Set only when a button is pressed, so a shared link loads silently.
  const [status, setStatus] = useState("");

  const text = headlineOverride || hero.headline;
  const pseudoOn = isLayerOn(layer, "locale");
  const activeSkill = hero.skills.find((skill) => skill.layer === layer);

  function choose(skill: HeroSkill) {
    if (layer === skill.layer) return turnOff();
    setLayer(skill.layer);
    const name = t(uiLocale, `xray.layer.${skill.layer}`);
    setStatus(`${t(uiLocale, "xray.announce.on", { layer: name })}. ${skill.proof}`);
  }

  function turnOff() {
    const selector = layer === "all" ? "button" : `[data-layer="${layer}"]`;
    flushSync(() => {
      setLayer("off");
      setStatus(t(uiLocale, "xray.announce.off"));
    });
    // The off button is gone now, so focus goes back to the skill.
    headline.current?.querySelector<HTMLButtonElement>(selector)?.focus();
  }

  return (
    <>
      <div className={styles.headlineWrap}>
        <h1
          ref={headline}
          className={styles.headline}
          lang={pseudoOn ? "en-XA" : undefined}
        >
          {headlineWithButtons()}
        </h1>
        {pseudoOn ? (
          <span className={styles.localeTag} aria-hidden="true">
            {t(uiLocale, "xray.locale.tag")}
          </span>
        ) : null}
      </div>
      <TokenChip
        label="type.statement · 36–64 / 1.14 / −3.5%"
        className={styles.typeChip}
      />
      <p className={styles.intro}>
        {activeSkill?.proof ?? hero.intro}
        {layer !== "off" ? (
          <>
            {" "}
            <button type="button" className={styles.off} onClick={turnOff}>
              {t(uiLocale, "xray.turnOff")}
            </button>
          </>
        ) : null}
      </p>
      <p role="status" className={styles.visuallyHidden}>
        {status}
      </p>
    </>
  );

  function headlineWithButtons() {
    // pseudo() swaps letters one for one after an opening bracket, so a
    // phrase found in the English sits one character later in en-XA.
    const shown = pseudoOn ? pseudo(text) : text;
    const shift = pseudoOn ? 1 : 0;
    const nodes: ReactNode[] = [];
    let end = 0;
    for (const match of findSkills(text, hero.skills)) {
      const { skill } = match;
      nodes.push(shown.slice(end, match.start + shift));
      end = match.end + shift;
      const phrase = shown.slice(match.start + shift, end);
      // Kept with the button, or a comma could start the next line.
      const punctuation = /^[,.;:!?]/.test(shown.slice(end)) ? shown[end++] : "";
      nodes.push(
        <span key={skill.layer} className={styles.keep}>
          <button
            type="button"
            className={styles.skill}
            data-layer={skill.layer}
            aria-pressed={isLayerOn(layer, skill.layer)}
            onClick={() => choose(skill)}
          >
            {phrase}
          </button>
          {punctuation}
        </span>,
      );
    }
    nodes.push(shown.slice(end));
    return nodes;
  }
}
