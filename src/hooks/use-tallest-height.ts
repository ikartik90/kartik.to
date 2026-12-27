"use client";

import { useLayoutEffect, type RefObject } from "react";

/**
 * While `active`, keeps `--tallest-height` on the element: the tallest it has been this time, so what is placed by it
 * holds still as its contents shrink. It stays on after, so a panel fades out where it stood.
 */
export function useTallestHeight(ref: RefObject<HTMLElement | null>, active: boolean): void {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!active || !el) return;

    let tallest = 0;
    const measure = () => {
      if (el.offsetHeight <= tallest) return;
      // Even, so half of it is a whole pixel.
      tallest = Math.ceil(el.offsetHeight / 2) * 2;
      el.style.setProperty("--tallest-height", `${tallest}px`);
    };

    el.style.removeProperty("--tallest-height");
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, active]);
}
