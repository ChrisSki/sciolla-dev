import { XrayFrame } from "@/components/xray/XrayFrame";
import { XrayToggle } from "@/components/xray/XrayToggle";
import type { PageHero } from "@/lib/content/types";
import styles from "./Hero.module.css";

export function Hero({ hero }: { hero: PageHero }) {
  return (
    <XrayFrame name="Hero" as="section" className={styles.hero}>
      <h1 className={styles.headline}>{hero.headline}</h1>
      <p className={styles.intro}>{hero.intro}</p>
      <XrayToggle />
    </XrayFrame>
  );
}
