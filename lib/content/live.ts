import { cookies } from "next/headers";
import { createClient } from "next-sanity";
import {
  defineLive,
  resolvePerspectiveFromCookies,
  resolveVariantFromCookies,
  type LivePerspective,
} from "next-sanity/live";
import { apiVersion, dataset, projectId } from "@/sanity/env";

/**
 * Sanity Live for Cache Components, as Sanity's Next.js docs set it up.
 * defineLive returns sanityFetch (tags each read for Live revalidation) and
 * <SanityLive /> (listens for content changes and revalidates or refreshes).
 */

/**
 * In Draft Mode, stega hides each field's Studio location in the text, so
 * Visual Editing can open it on click. Only visible editorial text is
 * encoded: never anchors, URLs, option values or dates, which the site uses
 * as IDs, links and lookup keys.
 */
const STEGA_FIELDS = new Set([
  "aboutIntro",
  "aboutTitle",
  "body",
  "buildLogIntro",
  "buildLogTitle",
  "company",
  "dates",
  "footerHeadline",
  "heading",
  "headline",
  "intro",
  "labIntro",
  "labTitle",
  "name",
  "navAbout",
  "navBuildLog",
  "navContact",
  "navLab",
  "navWork",
  "proof",
  "result",
  "role",
  "summary",
  // The text inside a section's rich text body. Code snippets are left alone.
  "text",
  "title",
  "workTitle",
  "year",
  "years",
]);

/** What a read needs from the request, resolved outside 'use cache'. */
export type FetchOptions = { perspective: LivePerspective; variant?: string; stega: boolean };

/** Visitors' reads, metadata routes and generateStaticParams. */
export const PUBLISHED: FetchOptions = { perspective: "published", stega: false };

/**
 * Draft Mode's options. Call it outside 'use cache', only when Draft Mode is
 * on. Visual Editing's server actions keep the perspective and variant picked
 * in Studio in cookies; without them, drafts.
 */
export async function getDraftFetchOptions(): Promise<FetchOptions> {
  const jar = await cookies();
  const perspective = await resolvePerspectiveFromCookies({ cookies: jar });
  const variant = await resolveVariantFromCookies({ cookies: jar });
  return { perspective: perspective ?? "drafts", variant, stega: true };
}

function createLive() {
  // Fixtures mode (tests, CI) has no project, and createClient throws without one.
  if (!projectId || !dataset) return null;
  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: true,
    perspective: "published",
    stega: {
      studioUrl: "/studio",
      filter: (props) => {
        const field = props.sourcePath.at(-1);
        return (
          typeof field === "string" &&
          STEGA_FIELDS.has(field) &&
          props.filterDefault(props)
        );
      },
    },
  });
  // The Viewer token. serverToken reads drafts on the server; browserToken
  // goes to the browser only in Draft Mode, for live draft updates.
  const token = process.env.SANITY_API_READ_TOKEN;
  return defineLive({ client, serverToken: token, browserToken: token, strict: true });
}

/** Null when the site runs on fixtures. */
export const live = createLive();
