import { Hero } from "@/components/Hero/Hero";
import { SiteFooter } from "@/components/SiteFooter/SiteFooter";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import { getHomePage, getSiteSettings } from "@/lib/content/client";
import styles from "./page.module.css";

export default async function Home() {
  const [settings, page] = await Promise.all([
    getSiteSettings(),
    getHomePage(),
  ]);

  return (
    <>
      <SiteNav name={settings.name} />
      <main id="top" className={styles.main}>
        <Hero hero={page.hero} />
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
