import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import type { ReactNode } from "react";
import { DeployProvider } from "@/components/DeployArt/DeployProvider";
import { XrayProvider } from "@/components/xray/XrayProvider";
import { clientMessages } from "@/lib/i18n";
import { MessagesProvider } from "@/lib/i18n/MessagesProvider";

// What the root layout wraps every page in.
function Layout({ children }: { children: ReactNode }) {
  return (
    <MessagesProvider messages={clientMessages("en")}>
      <XrayProvider>
        <DeployProvider hashes={["a3f9c21"]}>{children}</DeployProvider>
      </XrayProvider>
    </MessagesProvider>
  );
}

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
  render(await Home({
    params: Promise.resolve({ lang: "en" }),
    searchParams: Promise.resolve({}),
  }), { wrapper: Layout });

  expect(screen.getByRole("navigation", { name: "Main" })).toBeVisible();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "I’m Chris Sciolla. I build marketing sites, and the components, tokens, content models and localization behind them.",
  );
  const work = screen.getByRole("region", { name: "Selected work" });
  expect(work).toHaveAttribute("id", "work");
  expect(within(work).getAllByRole("article")).toHaveLength(3);
  expect(screen.getByRole("contentinfo")).toHaveTextContent(
    "Let’s build something.",
  );
});
