import { draftMode } from "next/headers";
import { live } from "@/lib/content/live";

/**
 * Sanity Live for every page, plus the draft-only UI in Draft Mode. Rendered
 * inside Suspense in the site layout, so reading Draft Mode doesn't take
 * pages out of their static shell. The Studio route group has its own
 * layout, so SanityLive never runs there (Sanity's advice for an embedded
 * Studio). See docs/visual-editing.md.
 */
export async function SanityTools() {
  const { isEnabled } = await draftMode();
  const DraftModeUi = isEnabled ? (await import("./draft-mode-ui")).DraftModeUi : null;
  return (
    <>
      {live && <live.SanityLive includeDrafts={isEnabled} />}
      {DraftModeUi && <DraftModeUi />}
    </>
  );
}
