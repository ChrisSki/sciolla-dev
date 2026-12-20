"use client";

import { useRouter } from "next/navigation";
import { VisualEditing } from "next-sanity/visual-editing/client-component";

/**
 * Visual Editing with this site's handlers. Loaded only in Draft Mode, by
 * visual-editing-loader.tsx.
 *
 * - refresh re-renders the page with the latest draft after a save in Studio.
 *   Without it, next-sanity ignores saves (it says so in a console.debug).
 * - onPerspectiveChange and onVariantChange tell Presentation the page
 *   handles those changes itself, so Presentation keeps the preview frame's
 *   URL as it is instead of reloading the frame. The perspective only
 *   changes if someone picks "published" or a release in Studio. next-sanity's
 *   own server VisualEditing passes both for the same reason.
 *
 * Draft reads always use the drafts perspective, so each handler just
 * re-renders the page.
 */
export default function SiteVisualEditing() {
  const router = useRouter();

  function rerender() {
    router.refresh();
  }

  function refresh() {
    router.refresh();
    // Give the re-render a moment before Presentation stops its spinner.
    return new Promise<void>((resolve) => setTimeout(resolve, 1000));
  }

  return (
    <VisualEditing
      refresh={refresh}
      onPerspectiveChange={rerender}
      onVariantChange={rerender}
    />
  );
}
