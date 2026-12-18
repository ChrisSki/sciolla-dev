import { beforeEach, expect, test, vi } from "vitest";
import { NextRequest } from "next/server";

const draft = vi.hoisted(() => ({ isEnabled: false, enable: vi.fn(), disable: vi.fn() }));
const studio = vi.hoisted(() => ({ secret: "studio-preview-secret" }));

vi.mock("next/headers", () => ({
  draftMode: async () => draft,
  cookies: async () => ({ get: () => undefined, set: vi.fn(), delete: vi.fn() }),
}));

// Stands in for the dataset: the one preview secret Studio has stored.
vi.mock("@/lib/content/sanity", () => {
  const client = {
    config: () => ({ token: "viewer" }),
    withConfig: () => client,
    fetch: async (_query: string, params: { secret: string }) => ({
      private:
        params.secret === studio.secret
          ? { _id: "secret", _updatedAt: "2026-12-18", secret: studio.secret, studioUrl: "http://localhost/studio" }
          : null,
      public: null,
    }),
  };
  return { previewClient: () => client };
});

const enable = await import("./enable/route");
const disable = await import("./disable/route");

const enableUrl = (params: Record<string, string>) =>
  new NextRequest(`http://localhost/api/draft-mode/enable?${new URLSearchParams(params)}`);

beforeEach(() => {
  draft.enable.mockClear();
  draft.disable.mockClear();
});

test("without a preview secret, Draft Mode stays off", async () => {
  const response = await enable.GET(enableUrl({ "sanity-preview-pathname": "/" }));

  expect(response.status).toBe(401);
  expect(draft.enable).not.toHaveBeenCalled();
});

test("with a preview secret Studio didn't issue, Draft Mode stays off", async () => {
  const response = await enable.GET(
    enableUrl({ "sanity-preview-secret": "guessed", "sanity-preview-pathname": "/" }),
  );

  expect(response.status).toBe(401);
  expect(draft.enable).not.toHaveBeenCalled();
});

test("Studio's own secret turns Draft Mode on and lands on the previewed page", async () => {
  const response = await enable
    .GET(enableUrl({ "sanity-preview-secret": studio.secret, "sanity-preview-pathname": "/work/hootsuite" }))
    .catch((error: { digest?: string }) => error);

  expect(draft.enable).toHaveBeenCalledOnce();
  // next/navigation's redirect() throws; its digest carries the target.
  expect((response as { digest?: string }).digest).toContain(";/work/hootsuite;");
});

test.each(["//example.com", "/\\example.com", "https://example.com/work"])(
  "a preview path on another site (%s) only keeps its path, so the redirect stays here",
  async (pathname) => {
    const outcome = await enable
      .GET(enableUrl({ "sanity-preview-secret": studio.secret, "sanity-preview-pathname": pathname }))
      .catch((error: { digest?: string }) => error);
    const target = (outcome as { digest: string }).digest.split(";")[2];

    expect(target).toMatch(/^\/(?!\/)/);
  },
);

test("a preview path that would become a protocol-relative URL is refused", async () => {
  const response = await enable.GET(
    enableUrl({
      "sanity-preview-secret": studio.secret,
      "sanity-preview-pathname": "https://example.com//example.com",
    }),
  );

  expect(response.status).toBe(400);
  expect(draft.enable).not.toHaveBeenCalled();
});

test.each(["GET", "POST"] as const)("exiting preview (%s) turns Draft Mode off and goes home", async (method) => {
  const response = await disable[method](
    new NextRequest("http://localhost/api/draft-mode/disable", { method }),
  );

  expect(draft.disable).toHaveBeenCalledOnce();
  expect(response.status).toBe(303);
  expect(response.headers.get("location")).toBe("http://localhost/");
});
