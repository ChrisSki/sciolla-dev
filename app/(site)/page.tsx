import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { Suspense } from "react";
import { About } from "@/components/About/About";
import { BuildLog } from "@/components/BuildLog/BuildLog";
import { Hero } from "@/components/Hero/Hero";
import { Lab } from "@/components/Lab/Lab";
import { SelectedWork } from "@/components/SelectedWork/SelectedWork";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { getBuildLog, getHomePage, getSiteSettings } from "@/lib/content/client";
import { getDraftFetchOptions, PUBLISHED, type FetchOptions } from "@/lib/content/live";
import styles from "./page.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode();
  // Metadata is plain text: never stega.
  const fetch = isEnabled ? { ...(await getDraftFetchOptions()), stega: false } : PUBLISHED;
  const [settings, page] = await Promise.all([getSiteSettings(fetch), getHomePage(fetch)]);
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      url: "/",
      siteName: settings.name,
      title: page.seo.title,
      description: page.seo.description,
    },
  };
}

// Sanity's Cache Components pattern: visitors get the published page,
// prerendered. Draft Mode resolves Studio's options at request time, inside
// Suspense, and passes them to the same cached reads.
export default async function Home() {
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <DraftHome />
      </Suspense>
    );
  }
  return HomeContent({ fetch: PUBLISHED });
}

async function DraftHome() {
  return <HomeContent fetch={await getDraftFetchOptions()} />;
}

async function HomeContent({ fetch }: { fetch: FetchOptions }) {
  const [settings, page, buildLog] = await Promise.all([
    getSiteSettings(fetch),
    getHomePage(fetch),
    getBuildLog(fetch),
  ]);

  return (
    <>
      <SiteNav name={settings.name} />
      <main id="top" className={styles.main}>
        <Hero hero={page.hero} />
        <SelectedWork caseStudies={page.caseStudies} />
        <Lab intro={page.labIntro} />
        <BuildLog
          intro={page.buildLogIntro}
          entries={buildLog}
          repoUrl={settings.repoUrl}
        />
        <About intro={page.aboutIntro} experience={page.experience} />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
