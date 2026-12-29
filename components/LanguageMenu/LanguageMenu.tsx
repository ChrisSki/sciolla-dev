import { languageName, localePath, SITE_LOCALES, t, type Locale } from "@/lib/i18n";
import styles from "./LanguageMenu.module.css";

/**
 * Links to this page in the site's other languages. The menu is a native
 * popover, so it opens, closes on Escape or an outside click, and returns
 * focus without any JavaScript.
 */
export function LanguageMenu({ locale, path }: { locale: Locale; path: string }) {
  const current = languageName(locale);
  return (
    <div className={styles.menu}>
      <button
        type="button"
        popoverTarget="language-menu"
        className={styles.button}
        aria-label={t(locale, "nav.language", { language: current })}
      >
        {current}
        <svg viewBox="0 0 10 6" aria-hidden="true" className={styles.arrow}>
          <path d="M1 1l4 4 4-4" />
        </svg>
      </button>
      <ul id="language-menu" popover="auto" className={styles.list}>
        {SITE_LOCALES.map((option) => (
          <li key={option}>
            {/* A full page load: the whole document changes language. */}
            <a
              href={localePath(option, path)}
              lang={option}
              hrefLang={option}
              aria-current={languageName(option) === current ? "true" : undefined}
              className={styles.link}
            >
              {languageName(option)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
