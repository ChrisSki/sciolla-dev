"use client";

import { lazy, Suspense } from "react";

// React.lazy (already in React) rather than next-sanity's VisualEditing,
// whose next/dynamic wrapper would ship in every visitor's layout chunk.
// The import below only runs when this renders, which is only in Draft Mode.
const VisualEditing = lazy(() =>
  import("next-sanity/visual-editing/client-component").then((m) => ({
    default: m.VisualEditing,
  })),
);

/** Click-to-edit overlays for the Presentation tool. Draft Mode only. */
export function VisualEditingLoader() {
  return (
    <Suspense fallback={null}>
      <VisualEditing />
    </Suspense>
  );
}
