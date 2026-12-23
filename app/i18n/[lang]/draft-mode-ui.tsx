import { VisualEditing } from "next-sanity/visual-editing";
import { DraftBanner } from "@/components/DraftBanner/DraftBanner";
import type { Locale } from "@/lib/i18n";
import { LazyHideInPresentation } from "./lazy-hide-in-presentation";

/** Loaded by SanityTools only when Draft Mode is on. */
export function DraftModeUi({ locale }: { locale: Locale }) {
  return (
    <>
      <VisualEditing />
      {/* Inside Studio, exiting would cut Presentation's connection. */}
      <LazyHideInPresentation>
        <DraftBanner locale={locale} />
      </LazyHideInPresentation>
    </>
  );
}
