import { LabTile } from "@/components/LabTile/LabTile";
import { ComponentChart } from "@/components/ComponentChart/ComponentChart";
import { sampleData } from "@/components/ComponentChart/sample-data";
import { DeployArt } from "@/components/DeployArt/DeployArt";
import { DesignToLive } from "@/components/DesignToLive/DesignToLive";
import { LocaleStress } from "@/components/LocaleStress/LocaleStress";
import { Section } from "@/components/Section/Section";
import { t, uiLocale } from "@/lib/i18n";
import styles from "./Lab.module.css";

export function Lab({ intro }: { intro: string }) {
  return (
    <Section id="lab" title={t(uiLocale, "lab.title")} intro={intro}>
      <div className={styles.tiles}>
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
        <LabTile
          variant="chart"
          title={t(uiLocale, "lab.chart.title")}
          description={t(uiLocale, "lab.chart.description")}
        >
          <ComponentChart data={sampleData} />
        </LabTile>
        <LabTile
          variant="generative"
          title={t(uiLocale, "lab.deploy.title")}
          description={t(uiLocale, "lab.deploy.description")}
        >
          <DeployArt />
        </LabTile>
      </div>
    </Section>
  );
}
