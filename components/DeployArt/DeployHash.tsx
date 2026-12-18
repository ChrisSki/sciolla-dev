"use client";

import { useDeploy } from "./DeployProvider";

/** The hash the deploy art is currently drawing, for use outside the tile. */
export function DeployHash({ className }: { className?: string }) {
  return <span className={className}>{useDeploy().hash}</span>;
}
