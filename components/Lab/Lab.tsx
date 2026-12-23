import { LabTile } from "@/components/LabTile/LabTile";
import { BlastRadius } from "@/components/BlastRadius/BlastRadius";
import { DeployReplay } from "@/components/DeployReplay/DeployReplay";
import { DesignToLive } from "@/components/DesignToLive/DesignToLive";
import { LocaleStress } from "@/components/LocaleStress/LocaleStress";
import { Section } from "@/components/Section/Section";
import { TokenChip } from "@/components/xray/TokenChip";
import { launch } from "@/lib/deploy-art/launch";
import { t, uiLocale } from "@/lib/i18n";
import { repoMap } from "@/lib/repo-map/repo-map";
import styles from "./Lab.module.css";

/** Files the blast radius offers as buttons, widest reach first. */
export const radiusExamples = [
  "app/tokens.css",
  "lib/content/types.ts",
  "components/Section/Section.tsx",
  "components/DeployReplay/scene.ts",
];

export function Lab({ intro }: { intro: string }) {
  return (
    <Section id="lab" title={t(uiLocale, "lab.title")} intro={intro}>
      <div className={styles.tiles}>
        <LabTile
          variant="generative"
          wide
          title={t(uiLocale, "lab.replay.title")}
          description={t(uiLocale, "lab.replay.description")}
        >
          <DeployReplay recording={launch} />
        </LabTile>
        <LabTile
          variant="chart"
          wide
          title={t(uiLocale, "lab.radius.title")}
          description={t(uiLocale, "lab.radius.description")}
        >
          <BlastRadius map={repoMap} examples={radiusExamples} />
        </LabTile>
        <LabTile
          variant="slider"
          title={t(uiLocale, "lab.slider.title")}
          description={t(uiLocale, "lab.slider.description")}
        >
          <DesignToLive />
        </LabTile>
        <LabTile
          variant="locale"
          title={t(uiLocale, "lab.locale.title")}
          description={t(uiLocale, "lab.locale.description")}
        >
          <LocaleStress />
        </LabTile>
        <TokenChip label="radius.card · 12" className={styles.radiusChip} />
      </div>
    </Section>
  );
}
