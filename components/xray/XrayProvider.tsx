"use client";

import {
  createContext,
  use,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export const LAYERS = [
  "off",
  "components",
  "tokens",
  "content",
  "locale",
  "all",
] as const;

export type XrayLayer = (typeof LAYERS)[number];

function isLayer(value: string | null): value is XrayLayer {
  return LAYERS.includes(value as XrayLayer);
}

/*
 * The URL is the store. It is read only in the browser: the server snapshot
 * is always "off", so the homepage stays prerendered and hydrates cleanly.
 */
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function getSnapshot(): XrayLayer {
  const value = new URLSearchParams(window.location.search).get("xray");
  return isLayer(value) ? value : "off";
}

function getServerSnapshot(): XrayLayer {
  return "off";
}

/** Replaces the current history entry, so toggling adds no Back steps. */
function setLayer(layer: XrayLayer) {
  const url = new URL(window.location.href);
  if (layer === "off") url.searchParams.delete("xray");
  else url.searchParams.set("xray", layer);
  window.history.replaceState(null, "", url);
  listeners.forEach((listener) => listener());
}

type XrayContextValue = {
  layer: XrayLayer;
  setLayer: (layer: XrayLayer) => void;
};

const XrayContext = createContext<XrayContextValue | null>(null);

export function XrayProvider({ children }: { children: ReactNode }) {
  const layer = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const value = useMemo(() => ({ layer, setLayer }), [layer]);
  return <XrayContext value={value}>{children}</XrayContext>;
}

export function useXray(): XrayContextValue {
  const context = use(XrayContext);
  if (!context) throw new Error("useXray must be used inside XrayProvider");
  return context;
}

/** True when the given layer is showing, directly or through All. */
export function isLayerOn(active: XrayLayer, layer: Exclude<XrayLayer, "off" | "all">) {
  return active === layer || active === "all";
}
