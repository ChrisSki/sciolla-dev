import type { SanityClient } from "@sanity/client";
import type { Ask } from "./translate.ts";

/** Asks Sanity's AI. Each call costs one of the plan's monthly AI credits. */
export function askSanity(client: SanityClient): Ask {
  // Agent Actions exist only in the experimental API version.
  const experimental = client.withConfig({ apiVersion: "vX" });
  return (instruction, texts) =>
    experimental.agent.action.prompt({
      instruction,
      instructionParams: { texts: { type: "constant", value: JSON.stringify(texts) } },
      format: "json",
      temperature: 0,
    });
}
