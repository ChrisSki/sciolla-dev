import { draftMode } from "next/headers";

/**
 * Draft-only UI: the preview banner and Visual Editing's click-to-edit
 * overlays. Rendered inside Suspense in the site layout, so reading Draft
 * Mode doesn't take pages out of their static shell. The module that uses
 * Visual Editing is imported only when Draft Mode is on, so visitors'
 * pages never reference it. See docs/visual-editing.md.
 */
export async function DraftModeTools() {
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  const { DraftModeUi } = await import("./draft-mode-ui");
  return <DraftModeUi />;
}
