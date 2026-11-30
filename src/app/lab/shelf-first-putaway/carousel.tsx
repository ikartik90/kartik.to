"use client";

import { Children, useEffect, useRef, type ReactNode } from "react";
import { css } from "../../../../styled-system/css";
import { restOffsets } from "@/components/carousel";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import { carouselLanding } from "@/utils/carousel-snap";

const scrollerStyle = css({
  width: "100%",
  overflowX: "auto",
  overscrollBehaviorX: "contain",
  scrollSnapType: "x mandatory",
  scrollbarWidth: "none",
  // A mouse drag and its glide place the scroll themselves.
  "&[data-panning]": { scrollSnapType: "none" },
});

// Padding on the track, not the scroller: a scroller's end padding isn't scrollable everywhere. Its `::after` covers
// the cards while a drag moves them, and wears the closed hand.
const trackStyle = css({
  position: "relative",
  display: "flex",
  gap: "16px",
  width: "max-content",
  boxSizing: "content-box",
  paddingInline: "24px",
  "&::after": { content: '""', position: "absolute", inset: 0, pointerEvents: "none" },
  "[data-panning] > &": { "&::after": { pointerEvents: "auto" } },
});

// A fixed width, so a card's truncated line can't widen it off the centre.
const slideStyle = css({ flexShrink: 0, width: "312px", minWidth: 0, scrollSnapAlign: "center" });

const dotStyle = css({
  width: "4px",
  height: "4px",
  borderRadius: "2px",
  backgroundColor: "var(--gs-ink-faint)",
  transition: "background-color 200ms var(--gs-ease-standard)",
  "&[data-active]": { backgroundColor: "var(--gs-ink-muted)" },
});

function restingCard(scroller: HTMLElement) {
  const offsets = restOffsets(scroller);
  const at = scroller.scrollLeft;
  return offsets.reduce((best, offset, n) => (Math.abs(offset - at) < Math.abs(offsets[best] - at) ? n : best), 0);
}

/** Cards that snap to the centre, with a dot for each; `index` follows the swipe and moves the cards when set. */
export function Carousel({ index, onIndex, children }: { index: number; onIndex: (index: number) => void; children: ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null);
  const placed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const count = Children.count(children);

  useDragScroll(scroller, {
    landing: (velocity) => {
      const el = scroller.current;
      return el ? carouselLanding(restOffsets(el), el.scrollLeft, velocity) : 0;
    },
  });

  useEffect(() => {
    const el = scroller.current;
    const smooth = placed.current;
    placed.current = true;
    if (!el || el.dataset.panning || restingCard(el) === index) return;
    el.scrollTo?.({ left: restOffsets(el)[index], behavior: smooth ? "smooth" : "instant" });
  }, [index]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Reports the card once the scroll comes to rest, so a glide past a card doesn't pick it. A drag's glide fires
  // `scrollend` every frame and may end without a scroll, so a settle under one waits for it.
  const settle = () => {
    clearTimeout(timer.current);
    const el = scroller.current;
    if (!el) return;
    if (el.dataset.panning) return scrolled();
    const next = restingCard(el);
    if (next !== index) onIndex(next);
  };
  const scrolled = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(settle, 120);
  };

  return (
    <div
      data-cursor="hand"
      className={css({ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", width: "100%" })}
    >
      <div ref={scroller} className={scrollerStyle} onScroll={scrolled} onScrollEnd={settle}>
        <div className={trackStyle}>
          {Children.map(children, (child, n) => (
            <div
              className={slideStyle}
              data-carousel-slide=""
              role="group"
              aria-roledescription="slide"
              aria-label={`${n + 1} of ${count}`}
            >
              {child}
            </div>
          ))}
        </div>
      </div>
      {count > 1 && (
        <div aria-hidden className={css({ display: "flex", alignItems: "center", gap: "4px", height: "8px", paddingInline: "2px" })}>
          {Array.from({ length: count }, (_, n) => (
            <span key={n} className={dotStyle} data-active={n === index || undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
