import type { SiteSettings } from "@/lib/content/types";
import { t, type Locale } from "@/lib/i18n";
import { DeployHash } from "@/components/DeployArt/DeployHash";
import { TokenChip } from "@/components/xray/TokenChip";
import { XrayFrame } from "@/components/xray/XrayFrame";
import styles from "./SiteFooter.module.css";

export function SiteFooter({ locale, settings }: { locale: Locale; settings: SiteSettings }) {
  return (
    <XrayFrame
      name="SiteFooter"
      as="footer"
      id="contact"
      className={styles.footer}
    >
      <div className={styles.inner}>
        <h2 className={styles.headline}>{settings.footerHeadline}</h2>
        <a href={`mailto:${settings.email}`} className={styles.email}>
          {settings.email}
        </a>
        <div className={styles.meta}>
          <p className={styles.builtWith}>
            {t(locale, "footer.builtWith")} · {t(locale, "footer.deploy")}{" "}
            <DeployHash className={styles.hash} />
          </p>
          <ul className={styles.social}>
            <li>
              <a href={settings.githubUrl} className={styles.link}>
                {t(locale, "footer.github")}
              </a>
            </li>
            <li>
              <a href={settings.linkedinUrl} className={styles.link}>
                {t(locale, "footer.linkedin")}
              </a>
            </li>
          </ul>
        </div>
        <TokenChip
          label="type.footer · 36–56 / 1.05 / −2.5%"
          className={styles.typeChip}
        />
      </div>
    </XrayFrame>
  );
}
