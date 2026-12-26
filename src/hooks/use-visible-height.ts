"use client";

import { useEffect, type RefObject } from "react";

/**
 * While `active`, keeps `--visible-height` on the element: the height an on-screen keyboard leaves, which no
 * viewport unit follows.
 */
export function useVisibleHeight(ref: RefObject<HTMLElement | null>, active: boolean): void {
  useEffect(() => {
    const el = ref.current;
    const viewport = window.visualViewport;
    if (!active || !el || !viewport) return;

    // Times the scale, since a pinch zoom shrinks it too.
    const measure = () =>
      el.style.setProperty("--visible-height", `${Math.round(viewport.height * viewport.scale)}px`);

    measure();
    viewport.addEventListener("resize", measure);
    return () => {
      viewport.removeEventListener("resize", measure);
      el.style.removeProperty("--visible-height");
    };
  }, [ref, active]);
}
