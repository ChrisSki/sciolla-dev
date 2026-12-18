import { LabTile } from "@/components/LabTile/LabTile";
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
      </div>
    </Section>
  );
}
