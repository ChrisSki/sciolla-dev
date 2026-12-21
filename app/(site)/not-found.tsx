import { draftMode } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { getSiteSettings } from "@/lib/content/client";
import { getDraftFetchOptions, PUBLISHED, type FetchOptions } from "@/lib/content/live";
import { t, uiLocale } from "@/lib/i18n";
import styles from "./not-found.module.css";

// Same pattern as the pages: published for visitors, Studio's options in Draft Mode.
export default async function NotFound() {
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <DraftNotFound />
      </Suspense>
    );
  }
  return NotFoundContent({ fetch: PUBLISHED });
}

async function DraftNotFound() {
  return <NotFoundContent fetch={await getDraftFetchOptions()} />;
}

async function NotFoundContent({ fetch }: { fetch: FetchOptions }) {
  const settings = await getSiteSettings(fetch);
  return (
    <>
      <SiteNav name={settings.name} onHomepage={false} />
      <main className={styles.main}>
        <h1 className={styles.title}>{t(uiLocale, "notFound.title")}</h1>
        <p className={styles.body}>{t(uiLocale, "notFound.body")}</p>
        <p>
          <Link href="/" className={styles.link}>
            {t(uiLocale, "notFound.home")}
          </Link>
        </p>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
