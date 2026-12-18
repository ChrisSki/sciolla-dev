import { createHmac } from "node:crypto";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { NextRequest } from "next/server";

const { revalidateTag } = vi.hoisted(() => ({ revalidateTag: vi.fn() }));
vi.mock("next/cache", () => ({ revalidateTag, cacheTag: vi.fn() }));
vi.mock("next/headers", () => ({ draftMode: async () => ({ isEnabled: false }) }));

const { POST } = await import("./route");

const SECRET = "test-webhook-secret";
const body = JSON.stringify({ _id: "page-home", _type: "page" });

/** Signs a body the way Sanity does: base64url HMAC-SHA256 of "<timestamp>.<body>". */
function sign(payload: string, secret: string, timestamp = Date.now()) {
  const hash = createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`)
    .digest("base64url");
  return `t=${timestamp},v1=${hash}`;
}

function webhook(headers: Record<string, string> = {}) {
  return new NextRequest("http://localhost/api/revalidate", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body,
  });
}

/** Runs the route, skipping the few seconds it waits for Sanity's CDN. */
async function send(request: NextRequest) {
  let settled = false;
  const response = POST(request).finally(() => {
    settled = true;
  });
  while (!settled) await vi.advanceTimersByTimeAsync(1000);
  return response;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout"] });
  vi.stubEnv("SANITY_REVALIDATE_SECRET", SECRET);
  revalidateTag.mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("a correctly signed publish webhook revalidates all CMS content", async () => {
  const response = await send(webhook({ "sanity-webhook-signature": sign(body, SECRET) }));

  expect(response.status).toBe(200);
  expect(revalidateTag).toHaveBeenCalledExactlyOnceWith("content", { expire: 0 });
});

test("a webhook signed with the wrong secret is rejected and revalidates nothing", async () => {
  const response = await send(webhook({ "sanity-webhook-signature": sign(body, "wrong-secret") }));

  expect(response.status).toBe(401);
  expect(revalidateTag).not.toHaveBeenCalled();
});

test("a request without a signature is rejected and revalidates nothing", async () => {
  const response = await send(webhook());

  expect(response.status).toBe(401);
  expect(revalidateTag).not.toHaveBeenCalled();
});

test("without a secret on the server, nothing is revalidated", async () => {
  vi.stubEnv("SANITY_REVALIDATE_SECRET", "");

  const response = await send(webhook({ "sanity-webhook-signature": sign(body, SECRET) }));

  expect(response.status).toBe(500);
  expect(revalidateTag).not.toHaveBeenCalled();
});
