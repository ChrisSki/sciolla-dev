"use client";

import { lazy, Suspense, type ReactNode } from "react";

// next-sanity/hooks brings in Visual Editing's client code (about 230 kB
// gzipped). Imported directly, it lands in every visitor's layout bundle even
// though only Draft Mode renders it. React.lazy fetches it only when rendered.
const HideInPresentation = lazy(() =>
  import("./hide-in-presentation").then((m) => ({ default: m.HideInPresentation })),
);

/** HideInPresentation, loaded on first render. Shows the children until then. */
export function LazyHideInPresentation({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={children}>
      <HideInPresentation>{children}</HideInPresentation>
    </Suspense>
  );
}
