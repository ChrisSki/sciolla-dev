import type { CodeLanguage } from "@/lib/content/types";
import { t, type Locale } from "@/lib/i18n";
import styles from "./CodeBlock.module.css";
import { highlight } from "./highlight";

/** A code snippet from the CMS, highlighted on the server. */
export async function CodeBlock({
  locale,
  code,
  language,
}: {
  locale: Locale;
  code: string;
  language: CodeLanguage;
}) {
  const lines = await highlight(code, language);
  return (
    // Focusable so long lines can be scrolled with the keyboard. Code reads
    // left to right and stays as written in every language.
    <pre
      className={styles.block}
      dir="ltr"
      translate="no"
      tabIndex={0}
      role="group"
      aria-label={t(locale, "caseStudy.code")}
    >
      <code>
        {lines.map((line, i) => (
          <span key={i}>
            {i > 0 ? "\n" : null}
            {line.map((token) => (
              <span key={token.offset} style={{ color: token.color }}>
                {token.content}
              </span>
            ))}
          </span>
        ))}
      </code>
    </pre>
  );
}
