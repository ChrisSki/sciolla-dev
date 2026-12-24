import { localePath, t, type Locale, type MessageId } from "@/lib/i18n";
import { LanguageMenu } from "@/components/LanguageMenu/LanguageMenu";
import { Logo } from "@/components/Logo/Logo";
import { TokenChip } from "@/components/xray/TokenChip";
import { XrayFrame } from "@/components/xray/XrayFrame";
import styles from "./SiteNav.module.css";
import Link from "next/link";

const LINKS: { href: string; label: MessageId }[] = [
  { href: "#work", label: "nav.work" },
  { href: "#lab", label: "nav.lab" },
  { href: "#build-log", label: "nav.buildLog" },
  { href: "#about", label: "nav.about" },
  { href: "#contact", label: "nav.contact" },
];

/**
 * The site's main nav. On the homepage its links are in-page (#work), which
 * keeps ?xray= in the address. Elsewhere, pass onHomepage={false} so the links
 * go back to the homepage's sections (/#work). path is the page the language
 * menu links to in other languages.
 */
export function SiteNav({
  locale,
  name,
  onHomepage = true,
  path = "/",
}: {
  locale: Locale;
  name: string;
  onHomepage?: boolean;
  path?: string;
}) {
  return (
    <XrayFrame name="SiteNav" as="header" className={styles.header}>
      <nav className={styles.nav} aria-label={t(locale, "nav.label")}>
        <Link href={localePath(locale, "/")} className={styles.home} aria-label={name}>
          <Logo />
        </Link>
        <ul className={styles.links}>
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={onHomepage ? link.href : localePath(locale, `/${link.href}`)} className={styles.link}>
                {t(locale, link.label)}
              </a>
            </li>
          ))}
        </ul>
        <LanguageMenu locale={locale} path={path} />
      </nav>
      <TokenChip label="color.line · #e5e5e5" className={styles.lineChip} />
    </XrayFrame>
  );
}
