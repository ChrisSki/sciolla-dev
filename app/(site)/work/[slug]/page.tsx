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
import { t, uiLocale } from "@/lib/i18n";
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
}: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  // Metadata is plain text: never stega.
  const fetch = isEnabled ? { ...(await getDraftFetchOptions()), stega: false } : PUBLISHED;
  const [settings, page] = await Promise.all([
    getSiteSettings(fetch),
    getCaseStudyPage(slug, fetch),
  ]);
  if (!page) return {};
  const url = `/work/${page.slug}`;
  return {
    title: page.seo.title,
    description: page.seo.description,
    alternates: { canonical: url },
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
export default async function CaseStudy({ params }: PageProps<"/work/[slug]">) {
  const { isEnabled } = await draftMode();
  if (isEnabled) {
    return (
      <Suspense fallback={null}>
        <DraftCaseStudy params={params} />
      </Suspense>
    );
  }
  const { slug } = await params;
  return CaseStudyContent({ slug, fetch: PUBLISHED });
}

async function DraftCaseStudy({ params }: Pick<PageProps<"/work/[slug]">, "params">) {
  const { slug } = await params;
  return <CaseStudyContent slug={slug} fetch={await getDraftFetchOptions()} />;
}

async function CaseStudyContent({ slug, fetch }: { slug: string; fetch: FetchOptions }) {
  const [settings, page] = await Promise.all([
    getSiteSettings(fetch),
    getCaseStudyPage(slug, fetch),
  ]);
  if (!page) notFound();

  return (
    <>
      <SiteNav name={settings.name} onHomepage={false} />
      <main className={styles.main}>
        <CaseStudyHeader page={page} />
        <div className={styles.layout}>
          <aside className={styles.rail}>
            <CaseStudyContents sections={page.sections} />
          </aside>
          <div className={styles.sections}>
            {page.sections.map((section) => (
              <CaseStudySection key={section.anchor} section={section} />
            ))}
            <p className={styles.end}>
              <Link href="/#work" className={styles.endLink}>
                {t(uiLocale, "caseStudy.backToWork")}
              </Link>
            </p>
          </div>
        </div>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
