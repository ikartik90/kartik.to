"use client";

import { useRef, type MouseEvent } from "react";
import { isPlainClick } from "@/utils/plain-click";

/** A project link's `onClick`: a plain click opens the project over the page, and any other follows the link. */
export function useCardPress(onOpen: () => void) {
  const opening = useRef(false);
  return (event: MouseEvent) => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    if (opening.current) return;
    opening.current = true;
    // Building the overlay holds the page for a moment: the card is let go in the frame before, or it stays pressed.
    requestAnimationFrame(() =>
      setTimeout(() => {
        opening.current = false;
        onOpen();
      }),
    );
  };
}
