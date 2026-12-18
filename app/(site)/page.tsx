import type { Metadata } from "next";
import { About } from "@/components/About/About";
import { BuildLog } from "@/components/BuildLog/BuildLog";
import { Hero } from "@/components/Hero/Hero";
import { Lab } from "@/components/Lab/Lab";
import { SelectedWork } from "@/components/SelectedWork/SelectedWork";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { getBuildLog, getHomePage, getSiteSettings } from "@/lib/content/client";
import styles from "./page.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const [settings, page] = await Promise.all([
    getSiteSettings({ stega: false }),
    getHomePage({ stega: false }),
  ]);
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

export default async function Home() {
  const [settings, page, buildLog] = await Promise.all([
    getSiteSettings(),
    getHomePage(),
    getBuildLog(),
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
