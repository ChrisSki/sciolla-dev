import { TokenChip } from "@/components/xray/TokenChip";
import { XrayFrame } from "@/components/xray/XrayFrame";
import { XrayToggle } from "@/components/xray/XrayToggle";
import type { PageHero } from "@/lib/content/types";
import { HeroHeadline } from "./HeroHeadline";
import styles from "./Hero.module.css";

export function Hero({ hero }: { hero: PageHero }) {
  return (
    <XrayFrame name="Hero" as="section" className={styles.hero}>
      <HeroHeadline headline={hero.headline} />
      <TokenChip
        label="type.display · 42–76 / 1.02 / −3.5%"
        className={styles.typeChip}
      />
      <p className={styles.intro}>{hero.intro}</p>
      <XrayToggle headline={hero.headline} />
      <TokenChip
        label="space.section · 64–112"
        className={styles.spaceChip}
      />
    </XrayFrame>
  );
}
