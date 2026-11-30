"use client";

import { useRef } from "react";
import { css } from "../../../../styled-system/css";
import { useDragScroll } from "@/hooks/use-drag-scroll";
import { FIXTURES, FLOOR, STOPS, WALKWAY, routeThrough, type Point } from "./floor";

const SECTION_FILL: Record<string, string> = { K: "var(--gs-yellow)", M: "var(--gs-blue)", X: "var(--gs-green)" };

const CORNER = 4;

// How far a flick carries the plan on, in ms of its release speed.
const COAST_MS = 400;

const scrollerStyle = css({ flex: "1 0 0", minWidth: 0, overflow: "auto", overscrollBehavior: "contain", scrollbarWidth: "none" });

// Padding on the plan, not the scroller: a scroller's end padding isn't scrollable everywhere. Its `::after` covers
// the plan while a drag moves it, and wears the closed hand.
const planStyle = css({
  position: "relative",
  width: "max-content",
  padding: "16px",
  "&::after": { content: '""', position: "absolute", inset: 0, pointerEvents: "none" },
  "[data-panning] > &": { "&::after": { pointerEvents: "auto" } },
});

// Rounds each turn of the walk by CORNER, on half pixels so the 1px dashes stay crisp.
function walkPath(points: Point[]) {
  const [x0, y0] = points[0];
  let d = `M${x0 + 0.5} ${y0 + 0.5}`;
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i];
    const next = points[i + 1];
    if (!next) {
      d += ` L${x + 0.5} ${y + 0.5}`;
      break;
    }
    const [px, py] = points[i - 1];
    const back = Math.min(CORNER, Math.hypot(x - px, y - py) / 2);
    const ahead = Math.min(CORNER, Math.hypot(next[0] - x, next[1] - y) / 2);
    const inX = x - Math.sign(x - px) * back;
    const inY = y - Math.sign(y - py) * back;
    const outX = x + Math.sign(next[0] - x) * ahead;
    const outY = y + Math.sign(next[1] - y) * ahead;
    d += ` L${inX + 0.5} ${inY + 0.5} Q${x + 0.5} ${y + 0.5} ${outX + 0.5} ${outY + 0.5}`;
  }
  return d;
}

/** The floor's fixtures with the carton's shelves picked out, and the walk between them; drags sideways with a mouse. */
export function ShelfMap({ shelves }: { shelves: string[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  useDragScroll(scroller, {
    momentum: true,
    landing: (velocity) => {
      const el = scroller.current;
      if (!el) return 0;
      return Math.min(Math.max(el.scrollLeft + velocity * COAST_MS, 0), el.scrollWidth - el.clientWidth);
    },
  });
  return (
    <div data-cursor="hand" className={css({ display: "flex", flex: "1 0 0", minHeight: 0 })}>
      <div ref={scroller} className={scrollerStyle}>
        <div className={planStyle}>
          <FloorPlan shelves={shelves} />
        </div>
      </div>
    </div>
  );
}

function FloorPlan({ shelves }: { shelves: string[] }) {
  const route = routeThrough(shelves);
  const planned = new Set(shelves);
  return (
    <svg
      width={FLOOR.width}
      height={FLOOR.height}
      viewBox={`0 0 ${FLOOR.width} ${FLOOR.height}`}
      className={css({ display: "block", overflow: "visible" })}
    >
      {FIXTURES.map(({ x, y, width, height, shelf }) => {
        const lit = shelf && planned.has(shelf);
        return (
          <g key={`${x}-${y}`}>
            <rect
              x={x}
              y={y}
              width={width}
              height={height}
              rx={4}
              fill={lit ? SECTION_FILL[shelf[0]] : "var(--gs-border-inner)"}
            />
            {lit && (
              <text
                x={x + width / 2}
                y={y + height / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--gs-border-inner)"
                className={css({ fontSize: "12px", fontWeight: 500, fontVariantNumeric: "lining-nums tabular-nums" })}
              >
                {shelf}
              </text>
            )}
          </g>
        );
      })}
      {route.length > 0 && (
        <path
          d={walkPath(route)}
          fill="none"
          stroke="var(--gs-ink-soft)"
          strokeWidth={1}
          strokeDasharray="2 2"
          strokeLinecap="round"
        />
      )}
      {route.length > 0 &&
        shelves
          .filter((shelf) => STOPS[shelf] !== undefined)
          .map((shelf) => {
            const [x, y] = WALKWAY[STOPS[shelf]];
            return <circle key={shelf} cx={x} cy={y} r={3} fill="var(--gs-ink-soft)" />;
          })}
    </svg>
  );
}
