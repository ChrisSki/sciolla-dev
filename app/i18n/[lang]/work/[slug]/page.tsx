import type { Metadata } from "next";
import { draftMode } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CaseStudyContents } from "@/components/CaseStudyContents/CaseStudyContents";
import { CaseStudyHeader } from "@/components/CaseStudyHeader/CaseStudyHeader";
import { CaseStudySection } from "@/components/CaseStudySection/CaseStudySection";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { languageAlternates, localePath, siteLocale, t } from "@/lib/i18n";
import {
  getCaseStudyPage,
  getCaseStudySlugs,
  getSiteSettings,
} from "@/lib/content/client";
import { getDraftFetchOptions, PUBLISHED, type FetchOptions } from "@/lib/content/live";
import styles from "./page.module.css";

export async function generateStaticParams() {
  const slugs = await getCaseStudySlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/i18n/[lang]/work/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const locale = siteLocale(lang);
  if (!locale) return {};
  const { isEnabled } = await draftMode();
  // Metadata is plain text: never stega.
  const fetch = isEnabled ? { ...(await getDraftFetchOptions()), stega: false } : PUBLISHED;
  const [settings, page] = await Promise.all([
    getSiteSettings(locale, fetch),
    getCaseStudyPage(slug, locale, fetch),
  ]);
  if (!page) return {};
  const url = localePath(locale, `/work/${page.slug}`);
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: url, languages: languageAlternates(`/work/${page.slug}`) },
    openGraph: {
      type: "article",
      url,
      siteName: settings.name,
      title: page.seo.title,
      description: page.seo.description,
    },
  };
}

// Same pattern as the homepage: published and prerendered for visitors,
// Studio's options resolved inside Suspense in Draft Mode.
export default async function CaseStudy({ params }: PageProps<"/i18n/[lang]/work/[slug]">) {
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <DraftCaseStudy params={params} />
      </Suspense>
    );
  }
  const { lang, slug } = await params;
  return CaseStudyContent({ lang, slug, fetch: PUBLISHED });
}

async function DraftCaseStudy({ params }: Pick<PageProps<"/i18n/[lang]/work/[slug]">, "params">) {
  const { lang, slug } = await params;
  return <CaseStudyContent lang={lang} slug={slug} fetch={await getDraftFetchOptions()} />;
}

async function CaseStudyContent({
  lang,
  slug,
  fetch,
}: {
  lang: string;
  slug: string;
  fetch: FetchOptions;
}) {
  const locale = siteLocale(lang);
  if (!locale) notFound();
  const [settings, page] = await Promise.all([
    getSiteSettings(locale, fetch),
    getCaseStudyPage(slug, locale, fetch),
  ]);
  if (!page) notFound();

  return (
    <>
      <SiteNav
        locale={locale}
        name={settings.name}
        onHomepage={false}
        path={`/work/${page.slug}`}
      />
      <main className={styles.main}>
        <CaseStudyHeader locale={locale} page={page} />
        <div className={styles.layout}>
          <aside className={styles.rail}>
            <CaseStudyContents locale={locale} sections={page.sections} />
          </aside>
          <div className={styles.sections}>
            {page.sections.map((section) => (
              <CaseStudySection key={section.anchor} locale={locale} section={section} />
            ))}
            <p className={styles.end}>
              <Link href={localePath(locale, "/#work")} className={styles.endLink}>
                {t(locale, "caseStudy.backToWork")}
              </Link>
            </p>
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} settings={settings} />
    </>
  );
}
