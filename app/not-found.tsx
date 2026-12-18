import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { getSiteSettings } from "@/lib/content/client";
import { t, uiLocale } from "@/lib/i18n";
import styles from "./not-found.module.css";

export default async function NotFound() {
  const settings = await getSiteSettings();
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
