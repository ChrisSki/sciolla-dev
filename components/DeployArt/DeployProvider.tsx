"use client";

import { createContext, use, type ReactNode } from "react";

const DeployContext = createContext<string | null>(null);

/** Holds the build's own commit hash, the first of the captured ones, for the footer. */
export function DeployProvider({ hashes, children }: { hashes: string[]; children: ReactNode }) {
  return <DeployContext value={hashes[0]}>{children}</DeployContext>;
}

export function useDeployHash(): string {
  const hash = use(DeployContext);
  if (!hash) throw new Error("useDeployHash needs a DeployProvider above it");
  return hash;
}
