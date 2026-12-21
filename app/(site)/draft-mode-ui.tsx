import { VisualEditing } from "next-sanity/visual-editing";
import { DraftBanner } from "@/components/DraftBanner/DraftBanner";
import { LazyHideInPresentation } from "./lazy-hide-in-presentation";

/** Loaded by SanityTools only when Draft Mode is on. */
export function DraftModeUi() {
  return (
    <>
      <VisualEditing />
      {/* Inside Studio, exiting would cut Presentation's connection. */}
      <LazyHideInPresentation>
        <DraftBanner />
      </LazyHideInPresentation>
    </>
  );
}
