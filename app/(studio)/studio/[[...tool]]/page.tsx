import { NextStudio } from "next-sanity/studio";
import config from "@/sanity.config";

// noindex, same-origin referrer and Studio's viewport.
export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
