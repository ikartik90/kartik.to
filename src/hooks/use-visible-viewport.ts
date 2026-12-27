"use client";

import { useLayoutEffect, type RefObject } from "react";

/**
 * While `active`, keeps `--visible-top`, `--visible-height` and `--visible-half` on the element: the part of the window an
 * on-screen keyboard leaves, which no viewport unit follows. They stay on after, so a panel fades out where it stood.
 */
export function useVisibleViewport(ref: RefObject<HTMLElement | null>, active: boolean): void {
  useLayoutEffect(() => {
    const el = ref.current;
    const viewport = window.visualViewport;
    if (!active || !el || !viewport) return;

    const measure = () => {
      // A pinch zoom shrinks and moves it too, and is no keyboard.
      const height = Math.round(viewport.height * viewport.scale);
      const top = viewport.scale > 1 ? 0 : Math.round(viewport.offsetTop);
      el.style.setProperty("--visible-height", `${height}px`);
      // A whole pixel, or what is centred by it is drawn between two.
      el.style.setProperty("--visible-half", `${Math.floor(height / 2)}px`);
      el.style.setProperty("--visible-top", `${top}px`);
    };

    measure();
    viewport.addEventListener("resize", measure);
    // Safari slides the page up under a keyboard.
    viewport.addEventListener("scroll", measure);
    return () => {
      viewport.removeEventListener("resize", measure);
      viewport.removeEventListener("scroll", measure);
    };
  }, [ref, active]);
}
