import type { NextRequest } from "next/server";
import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { previewClient } from "@/lib/content/sanity";

/** Where Studio asks to land after Draft Mode is on (next-sanity's param name). */
const PATHNAME_PARAM = "sanity-preview-pathname";

/**
 * True for a path on this site. next-sanity redirects to the pathname of
 * this param, and a pathname like "//example.com" is a protocol-relative URL
 * to another site.
 */
function isSameSitePath(target: string): boolean {
  return !new URL(target, "http://localhost").pathname.startsWith("//");
}

/**
 * Opened by the Presentation tool. next-sanity checks the request's preview
 * secret against the dataset with the Viewer token (401 when it doesn't
 * match), turns on Draft Mode and redirects to the previewed path.
 */
export async function GET(request: NextRequest) {
  const target = request.nextUrl.searchParams.get(PATHNAME_PARAM);
  if (target && !isSameSitePath(target)) {
    return new Response("Invalid preview path", { status: 400 });
  }
  const client = previewClient();
  if (!client) {
    return new Response("Preview isn't configured", { status: 500 });
  }
  return defineEnableDraftMode({ client }).GET(request);
}
