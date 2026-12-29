import type { MouseEvent } from "react";
import { hasUnsavedShaderPresetWork, useShaderPresetDraftStore } from "@/store/shader-preset-draft";
import { isPlainClick } from "./plain-click";

/** For a link off a playground: the router never unloads the page, so over unsaved work the browser follows it and asks. */
export function leaveByLink(
  event: MouseEvent<HTMLAnchorElement>,
  load: (href: string) => void = (href) => window.location.assign(href),
): void {
  if (!isPlainClick(event) || !hasUnsavedShaderPresetWork(useShaderPresetDraftStore.getState())) return;
  event.preventDefault();
  load(event.currentTarget.href);
}
