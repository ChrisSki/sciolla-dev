"use client";

import { useDeployHash } from "./DeployProvider";

/** The commit this build was made from. */
export function DeployHash({ className }: { className?: string }) {
  return <span className={className}>{useDeployHash()}</span>;
}
