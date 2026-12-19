import { draftMode } from "next/headers";
import type { NextRequest } from "next/server";

/**
 * Exits Draft Mode and goes home. The draft banner posts here (the Next.js
 * guide's advice for changing cookies); GET is kept for the Presentation tool.
 */
async function exitDraftMode(request: NextRequest) {
  (await draftMode()).disable();
  return Response.redirect(new URL("/", request.url), 303);
}

export { exitDraftMode as GET, exitDraftMode as POST };
