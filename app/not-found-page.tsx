import { draftMode } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { getSiteSettings } from "@/lib/content/client";
import { getDraftFetchOptions, PUBLISHED, type FetchOptions } from "@/lib/content/live";
import { localePath, t, type Locale } from "@/lib/i18n";
import styles from "./not-found-page.module.css";

/**
 * The 404 page. Same pattern as the pages: published for visitors, Studio's
 * options in Draft Mode.
 */
export async function NotFoundPage({ locale }: { locale: Locale }) {
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <DraftNotFound locale={locale} />
      </Suspense>
    );
  }
  return NotFoundContent({ locale, fetch: PUBLISHED });
}

async function DraftNotFound({ locale }: { locale: Locale }) {
  return <NotFoundContent locale={locale} fetch={await getDraftFetchOptions()} />;
}

async function NotFoundContent({ locale, fetch }: { locale: Locale; fetch: FetchOptions }) {
  const settings = await getSiteSettings(locale, fetch);
  return (
    <>
      <SiteNav locale={locale} name={settings.name} onHomepage={false} />
      <main className={styles.main}>
        <h1 className={styles.title}>{t(locale, "notFound.title")}</h1>
        <p className={styles.body}>{t(locale, "notFound.body")}</p>
        <p>
          <Link href={localePath(locale, "/")} className={styles.link}>
            {t(locale, "notFound.home")}
          </Link>
        </p>
      </main>
      <SiteFooter locale={locale} settings={settings} />
    </>
  );
}
