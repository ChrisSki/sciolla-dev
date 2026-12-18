import { t, type Locale } from "@/lib/i18n";
import styles from "./LocaleStress.module.css";

// The same card in four locales. German runs long, en-XA runs about 40%
// longer, and Arabic flips the direction, so a layout that holds here holds.
const CARDS: { locale: Locale; dir: "ltr" | "rtl"; label: string }[] = [
  { locale: "en", dir: "ltr", label: "en" },
  { locale: "de", dir: "ltr", label: "de" },
  { locale: "en-XA", dir: "ltr", label: "en-XA · pseudo" },
  { locale: "ar", dir: "rtl", label: "ar · rtl" },
];

export function LocaleStress() {
  return (
    <ul className={styles.cards}>
      {CARDS.map(({ locale, dir, label }) => (
        <li key={locale} lang={locale} dir={dir} className={styles.card}>
          {/* The code is data, not text in the card's language. */}
          <span lang="en" className={styles.code}>
            {label}
          </span>
          <p className={styles.title}>{t(locale, "lab.locale.cardTitle")}</p>
          {/* A specimen of a button, not a control: it would do nothing. */}
          <span className={styles.action}>{t(locale, "lab.locale.cardAction")}</span>
        </li>
      ))}
    </ul>
  );
}
