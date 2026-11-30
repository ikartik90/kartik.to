import { useEffect, useRef } from "react";
import { cubicBezier } from "@/utils/eased-fade";

// Material 3's TwoRowsTopAppBar: the bar's title fades in on TopTitleAlphaEasing as the big one fades out linearly.
const topTitleAlpha = cubicBezier(0.8, 0, 0.8, 0.15);

/** How much of the heading has scrolled up past the top of its scroll box, from 0 to 1. */
export function collapsedFraction({ scrolled, top, height }: { scrolled: number; top: number; height: number }) {
  return Math.min(Math.max((scrolled - top) / height, 0), 1);
}

/** Hands a scrolled-away heading over to a one-line title in the bar above it, as the scroll goes. */
export function useCollapsingTitle() {
  const scroller = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const title = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const box = scroller.current;
    const big = heading.current;
    const small = title.current;
    if (!box || !big || !small) return;
    const update = () => {
      const top = big.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
      const fraction = collapsedFraction({ scrolled: box.scrollTop, top, height: big.offsetHeight || 1 });
      small.style.opacity = String(topTitleAlpha(fraction));
      big.style.opacity = String(1 - fraction);
    };
    update();
    box.addEventListener("scroll", update, { passive: true });
    return () => box.removeEventListener("scroll", update);
  }, []);

  return { scroller, heading, title };
}
