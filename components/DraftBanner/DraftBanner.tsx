import { t, type Locale } from "@/lib/i18n";

// A React <style> rather than a CSS Module: React adds it to the page only
// when the banner renders, so visitors' pages carry none of it. A CSS Module
// imported anywhere under the site layout ships in its CSS for everyone.
// Fixed to the bottom edge, over the page, so showing it never shifts layout.
const css = `
.draft-banner {
  position: fixed;
  inset-inline: 0;
  inset-block-end: 0;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 24px;
  padding-block: 12px max(12px, env(safe-area-inset-bottom, 0px));
  padding-inline: max(var(--space-gutter), env(safe-area-inset-left, 0px))
    max(var(--space-gutter), env(safe-area-inset-right, 0px));
  background: var(--color-ink);
  color: var(--color-paper);
  font: var(--type-body);
}
/* Keeps focused elements clear of the banner (WCAG 2.4.11). */
html:has(.draft-banner) {
  scroll-padding-block-end: 6rem;
}
/* The X-ray off button is fixed to the same edge: lift it clear. */
html:has(.draft-banner) [data-xray-off] {
  inset-block-end: 9rem;
}
/* The global ink focus ring would vanish on the ink background. */
.draft-banner :focus-visible {
  outline-color: var(--color-paper);
}
.draft-banner p {
  margin: 0;
}
.draft-banner button {
  min-block-size: 44px;
  padding-inline: 16px;
  border: 1px solid var(--color-paper);
  border-radius: var(--radius-pill);
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.draft-banner button:hover {
  background: var(--color-paper);
  color: var(--color-ink);
}
`;

/**
 * Shown only in Draft Mode. A plain form posts to the exit route, so the
 * banner ships no JavaScript and can't be triggered by a link prefetch.
 */
export function DraftBanner({ locale }: { locale: Locale }) {
  return (
    <div role="region" aria-label={t(locale, "draft.label")} className="draft-banner">
      <style href="draft-banner" precedence="default">
        {css}
      </style>
      <p>
        <strong>{t(locale, "draft.label")}.</strong> {t(locale, "draft.body")}
      </p>
      <form action="/api/draft-mode/disable" method="post">
        <button type="submit">{t(locale, "draft.exit")}</button>
      </form>
    </div>
  );
}
