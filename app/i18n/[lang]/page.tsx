import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { About } from "@/components/About/About";
import { BuildLog } from "@/components/BuildLog/BuildLog";
import { Hero } from "@/components/Hero/Hero";
import { Lab } from "@/components/Lab/Lab";
import { SelectedWork } from "@/components/SelectedWork/SelectedWork";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { getBuildLog, getHomePage, getSiteSettings } from "@/lib/content/client";
import { languageAlternates, localePath, siteLocale } from "@/lib/i18n";
import { getDraftFetchOptions, PUBLISHED, type FetchOptions } from "@/lib/content/live";
import styles from "./page.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/i18n/[lang]">): Promise<Metadata> {
  const locale = siteLocale((await params).lang);
  if (!locale) return {};
  const { isEnabled } = await draftMode();
  // Metadata is plain text: never stega.
  const fetch = isEnabled ? { ...(await getDraftFetchOptions()), stega: false } : PUBLISHED;
  const [settings, page] = await Promise.all([getSiteSettings(locale, fetch), getHomePage(locale, fetch)]);
  const url = localePath(locale, "/");
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: url, languages: languageAlternates("/") },
    openGraph: {
      type: "website",
      url,
      siteName: settings.name,
      title: page.seo.title,
      description: page.seo.description,
    },
  };
}

// Sanity's Cache Components pattern: visitors get the published page,
// prerendered. Draft Mode resolves Studio's options at request time, inside
// Suspense, and passes them to the same cached reads.
export default async function Home({ params }: PageProps<"/i18n/[lang]">) {
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <DraftHome params={params} />
      </Suspense>
    );
  }
  return HomeContent({ params, fetch: PUBLISHED });
}

type Params = Pick<PageProps<"/i18n/[lang]">, "params">;

async function DraftHome({ params }: Params) {
  return <HomeContent params={params} fetch={await getDraftFetchOptions()} />;
}

async function HomeContent({ params, fetch }: Params & { fetch: FetchOptions }) {
  const locale = siteLocale((await params).lang);
  if (!locale) notFound();
  const [settings, page, buildLog] = await Promise.all([
    getSiteSettings(locale, fetch),
    getHomePage(locale, fetch),
    getBuildLog(locale, fetch),
  ]);

  return (
    <>
      <SiteNav locale={locale} settings={settings} />
      <main id="top" className={styles.main}>
        <Hero locale={locale} hero={page.hero} />
        <SelectedWork locale={locale} title={page.workTitle} caseStudies={page.caseStudies} />
        <Lab locale={locale} title={page.labTitle} intro={page.labIntro} />
        <BuildLog
          locale={locale}
          title={page.buildLogTitle}
          intro={page.buildLogIntro}
          entries={buildLog}
          repoUrl={settings.repoUrl}
        />
        <About
          locale={locale}
          title={page.aboutTitle}
          intro={page.aboutIntro}
          experience={page.experience}
        />
      </main>
      <SiteFooter locale={locale} settings={settings} />
    </>
  );
}
