import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import { XrayProvider } from "@/components/xray/XrayProvider";

vi.mock("next/cache", () => ({ cacheTag: vi.fn() }));
vi.mock("next/headers", () => ({
  draftMode: async () => ({ isEnabled: false }),
}));

const { default: Home } = await import("./page");

beforeEach(() => {
  vi.stubEnv("CONTENT_SOURCE", "fixtures");
});

// Home is an async Server Component: await it, then render what it returns.
test("the homepage shows the nav, the hero and selected work from the CMS, and the footer", async () => {
  render(await Home(), { wrapper: XrayProvider });

  expect(screen.getByRole("navigation", { name: "Main" })).toBeVisible();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "I build interfaces, and the systems behind them.",
  );
  const work = screen.getByRole("region", { name: "Selected work" });
  expect(work).toHaveAttribute("id", "work");
  expect(within(work).getAllByRole("article")).toHaveLength(3);
  expect(screen.getByRole("contentinfo")).toHaveTextContent(
    "Let’s build something.",
  );
});
