"use client";

import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";

type Deploy = { hash: string; next: () => void };

const DeployContext = createContext<Deploy | null>(null);

/**
 * Holds which captured hash is drawn, shared by the deploy art tile and the
 * footer. It always starts at the build's own commit, so server and client
 * render the same thing.
 */
export function DeployProvider({ hashes, children }: { hashes: string[]; children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const next = useCallback(() => setIndex((i) => (i + 1) % hashes.length), [hashes.length]);
  const value = useMemo(() => ({ hash: hashes[index], next }), [hashes, index, next]);
  return <DeployContext value={value}>{children}</DeployContext>;
}

export function useDeploy(): Deploy {
  const deploy = use(DeployContext);
  if (!deploy) throw new Error("useDeploy needs a DeployProvider above it");
  return deploy;
}
