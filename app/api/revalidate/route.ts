import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { CONTENT_TAG } from "@/lib/content/client";

/**
 * Sanity's publish/unpublish webhook. A valid signature revalidates every
 * CMS read; anything else changes nothing. Only POST is exported, so Next
 * answers other methods with 405.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    return Response.json({ message: "Revalidation isn't configured" }, { status: 500 });
  }

  // Waits a few seconds after a valid signature, so the CDN that published
  // reads use has the new content before the next visit refetches it.
  const { isValidSignature } = await parseBody(request, secret);
  if (!isValidSignature) {
    return Response.json({ message: "Invalid signature" }, { status: 401 });
  }

  // expire: 0 so the next visit gets published content, not a stale copy.
  revalidateTag(CONTENT_TAG, { expire: 0 });
  return Response.json({ revalidated: true });
}
