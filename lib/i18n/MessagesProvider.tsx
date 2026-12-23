"use client";

import { createContext, use, useCallback, type ReactNode } from "react";
import type { ClientMessageId } from "./index";
import { fill, type Vars } from "./fill";

const MessagesContext = createContext<Record<ClientMessageId, string> | null>(null);

/** Gives browser components the page's strings, in its language only. */
export function MessagesProvider({
  messages,
  children,
}: {
  messages: Record<ClientMessageId, string>;
  children: ReactNode;
}) {
  return <MessagesContext value={messages}>{children}</MessagesContext>;
}

/** The browser's t(): the same lookup, already in the page's language. */
export function useT() {
  const messages = use(MessagesContext);
  if (!messages) throw new Error("useT must be used inside MessagesProvider");
  return useCallback(
    (id: ClientMessageId, vars?: Vars) => fill(messages[id], vars),
    [messages],
  );
}
