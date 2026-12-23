import { XrayFrame } from "@/components/xray/XrayFrame";
import type { PageHero } from "@/lib/content/types";
import { t, type Locale } from "@/lib/i18n";
import { HeroIntroduction } from "./HeroIntroduction";
import styles from "./Hero.module.css";

export function Hero({ locale, hero }: { locale: Locale; hero: PageHero }) {
  return (
    <XrayFrame name="Hero" as="section" className={styles.hero}>
      <HeroIntroduction hero={hero} />
      <div className={styles.actions}>
        <a href="#work" className={styles.primary}>
          {t(locale, "hero.seeWork")}
        </a>
        <a href="/chris-sciolla-cv.pdf" download className={styles.secondary}>
          {t(locale, "about.downloadCv")}
        </a>
      </div>
    </XrayFrame>
  );
}
