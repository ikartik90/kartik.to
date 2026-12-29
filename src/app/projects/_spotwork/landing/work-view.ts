"use client";

import { useSyncExternalStore } from "react";

/** How the homepage shows its projects: the mosaic of their features, or a card each. */
export type WorkView = "mosaic" | "cards";

/** The view where the address doesn't ask for one with `?work=`. */
const DEFAULT_VIEW: WorkView = "mosaic";

/** The mosaic is Newline's look only, so the current look keeps its cards. */
export function workViewOf(search: string, look: string | null): WorkView {
  if (look !== "newline") return "cards";
  const asked = new URLSearchParams(search).get("work");
  return asked === "mosaic" || asked === "cards" ? asked : DEFAULT_VIEW;
}

let view: WorkView | undefined;
// Read once: the overlay's addresses don't carry the page's query.
const read = () => (view ??= workViewOf(window.location.search, document.documentElement.getAttribute("data-look")));

export const useWorkView = () => useSyncExternalStore(() => () => {}, read, () => DEFAULT_VIEW);
