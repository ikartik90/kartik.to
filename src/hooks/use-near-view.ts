"use client";

import { useEffect, useState, type RefObject } from "react";

/** Its nearest scrolling ancestor, which clips it before any margin on the viewport counts (`<body>` scrolls the page). */
function scrollerOf(element: HTMLElement): Element | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if (overflowY === "auto" || overflowY === "scroll") return node;
  }
  return null;
}

/**
 * True from the first time the element comes within a screen's height of the screen, and for good after, or without
 * `once` only while it's that near.
 */
export function useNearView(ref: RefObject<HTMLElement | null>, { once = true } = {}): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if ((once && near) || !element) return;
    if (typeof IntersectionObserver === "undefined") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNear(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!once) setNear(entries.at(-1)!.isIntersecting);
        else if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { root: scrollerOf(element), rootMargin: "100% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref, once, near]);

  return near;
}
