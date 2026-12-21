"use client";

import type { ReactNode } from "react";
import { useIsPresentationTool } from "next-sanity/hooks";

/**
 * Renders its children except inside Studio's Presentation tool, as Sanity's
 * docs do for the exit-preview control. Exiting there turns Draft Mode off in
 * the preview frame, which cuts Presentation's connection to the page.
 */
export function HideInPresentation({ children }: { children: ReactNode }) {
  return useIsPresentationTool() ? null : children;
}
