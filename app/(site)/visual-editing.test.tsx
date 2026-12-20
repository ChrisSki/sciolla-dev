import { render } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";
import type { VisualEditingProps } from "next-sanity/visual-editing/client-component";

const router = vi.hoisted(() => ({ refresh: vi.fn() }));
const received = vi.hoisted(() => ({ props: null as VisualEditingProps | null }));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
// Stands in for next-sanity's overlays, keeping what the page hands them.
vi.mock("next-sanity/visual-editing/client-component", () => ({
  VisualEditing: (props: VisualEditingProps) => {
    received.props = props;
    return null;
  },
}));

const { default: SiteVisualEditing } = await import("./visual-editing");

beforeEach(() => {
  router.refresh.mockClear();
  received.props = null;
  render(<SiteVisualEditing />);
});

test("saving an edit in Studio re-renders the preview with the latest draft", async () => {
  const done = received.props?.refresh?.({ source: "mutation", livePreviewEnabled: false } as never);

  expect(done).not.toBe(false);
  expect(router.refresh).toHaveBeenCalledOnce();
});

test("the preview handles perspective changes itself, so Presentation doesn't reload the frame", () => {
  // Without this, Presentation reloads the preview frame when the perspective changes.
  expect(received.props?.onPerspectiveChange).toBeTypeOf("function");

  received.props?.onPerspectiveChange?.("drafts");
  expect(router.refresh).toHaveBeenCalledOnce();
});
