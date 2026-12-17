import { t, uiLocale, type MessageId } from "@/lib/i18n";
import { XrayFrame } from "@/components/xray/XrayFrame";
import styles from "./SiteNav.module.css";

const LINKS: { href: string; label: MessageId }[] = [
  { href: "#work", label: "nav.work" },
  { href: "#lab", label: "nav.lab" },
  { href: "#build-log", label: "nav.buildLog" },
  { href: "#about", label: "nav.about" },
  { href: "#contact", label: "nav.contact" },
];

export function SiteNav({ name }: { name: string }) {
  return (
    <XrayFrame name="SiteNav" as="header" className={styles.header}>
      <nav className={styles.nav} aria-label={t(uiLocale, "nav.label")}>
        <a href="#top" className={styles.name}>
          {name}
        </a>
        <ul className={styles.links}>
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={styles.link}>
                {t(uiLocale, link.label)}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </XrayFrame>
  );
}
