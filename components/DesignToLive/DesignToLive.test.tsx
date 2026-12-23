import type { ReactNode } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test } from "vitest";
import { clientMessages } from "@/lib/i18n";
import { MessagesProvider } from "@/lib/i18n/MessagesProvider";
import { DesignToLive } from "./DesignToLive";

function Messages({ children }: { children: ReactNode }) {
  return <MessagesProvider messages={clientMessages("en")}>{children}</MessagesProvider>;
}

function wireframe(container: HTMLElement) {
  // The wireframe is decorative and hidden from assistive technology, so it
  // has no role or name to query by.
  const layer = container.querySelector<HTMLElement>('[aria-hidden="true"]');
  if (!layer) throw new Error("No wireframe layer");
  return layer;
}

// jsdom doesn't move range inputs on arrow keys, so the keyboard itself is
// covered end to end (e2e/lab.spec.ts). Here: the split follows the value.
test("moving the slider moves the split between comp and live", () => {
  const { container } = render(<DesignToLive />, { wrapper: Messages });
  const slider = screen.getByRole("slider", { name: "comp to live" });

  expect(slider).toHaveValue("50");
  expect(wireframe(container).style.clipPath).toBe("inset(0px 50% 0px 0px)");

  fireEvent.change(slider, { target: { value: "80" } });
  expect(wireframe(container).style.clipPath).toBe("inset(0px 20% 0px 0px)");

  fireEvent.change(slider, { target: { value: "0" } });
  expect(wireframe(container).style.clipPath).toBe("inset(0px 100% 0px 0px)");
});

test("the signup form sends nothing and shows no success message", async () => {
  const user = userEvent.setup();
  render(<DesignToLive />, { wrapper: Messages });

  await user.type(screen.getByRole("textbox", { name: "Email" }), "me@example.com");
  await user.click(screen.getByRole("button", { name: "Subscribe" }));

  // Still the same form, with what was typed, and nothing claiming success.
  expect(screen.getByRole("textbox", { name: "Email" })).toHaveValue("me@example.com");
  expect(screen.queryByText(/thank|subscribed|success/i)).toBeNull();
});
