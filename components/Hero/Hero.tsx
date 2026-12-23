import { ContentPanel } from "@/components/xray/ContentPanel";
import { TokenSwatches } from "@/components/xray/TokenSwatches";
import { XrayFrame } from "@/components/xray/XrayFrame";
import type { PageHero } from "@/lib/content/types";
import { t, uiLocale } from "@/lib/i18n";
import { HeroIntroduction } from "./HeroIntroduction";
import styles from "./Hero.module.css";

export function Hero({ hero }: { hero: PageHero }) {
  return (
    <XrayFrame name="Hero" as="section" className={styles.hero}>
      <HeroIntroduction hero={hero} />
      <div className={styles.actions}>
        <a href="#work" className={styles.primary}>
          {t(uiLocale, "hero.seeWork")}
        </a>
        <a href="/chris-sciolla-cv.pdf" download className={styles.secondary}>
          {t(uiLocale, "about.downloadCv")}
        </a>
      </div>
      <TokenSwatches />
      <ContentPanel headline={hero.headline} />
    </XrayFrame>
  );
}
