import { DraftBanner } from "@/components/DraftBanner/DraftBanner";
import { VisualEditingLoader } from "./visual-editing-loader";

/** Loaded by DraftModeTools only when Draft Mode is on. */
export function DraftModeUi() {
  return (
    <>
      <DraftBanner />
      <VisualEditingLoader />
    </>
  );
}
