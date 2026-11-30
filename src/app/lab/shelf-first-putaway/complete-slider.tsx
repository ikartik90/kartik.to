"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { css } from "../../../../styled-system/css";
import ArrowRightIcon from "./icons/arrow-right-green.svg";
import { text } from "./parts";

const THUMB = 44;
const INSET = 7;

/** "Slide to complete": drag the thumb to the end, or press End or the arrow keys. */
export function CompleteSlider({ onComplete }: { onComplete: () => void }) {
  const [value, setValue] = useState(0);
  const [dragging, setDragging] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const start = useRef({ x: 0, value: 0 });

  const travel = () => (track.current?.clientWidth ?? 0) - THUMB - INSET * 2;
  const settle = (next: number) => {
    const clamped = Math.max(0, Math.min(100, next));
    setValue(clamped);
    if (clamped === 100) onComplete();
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    start.current = { x: event.clientX, value };
    setDragging(true);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging || !travel()) return;
    setValue(Math.max(0, Math.min(100, start.current.value + ((event.clientX - start.current.x) / travel()) * 100)));
  };
  const onPointerUp = () => {
    setDragging(false);
    settle(value >= 95 ? 100 : 0);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 25, ArrowUp: 25, ArrowLeft: -25, ArrowDown: -25 }[event.key];
    if (step !== undefined) settle(value + step);
    else if (event.key === "End") settle(100);
    else if (event.key === "Home") settle(0);
    else return;
    event.preventDefault();
  };

  return (
    <div
      ref={track}
      className={css({
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "48px",
        borderRadius: "24px",
        border: "1px solid var(--gs-border)",
        backgroundColor: "var(--gs-glass)",
        backdropFilter: "blur(5px)",
      })}
    >
      <span className={text({ size: "md", tone: "muted" })} style={{ color: "var(--gs-ink-faint)" }}>
        Slide to complete
      </span>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Slide to complete"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className={css({
          position: "absolute",
          top: `${INSET}px`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: `${THUMB}px`,
          height: "32px",
          borderRadius: "16px",
          backgroundColor: "var(--gs-green-wash)",
          cursor: "grab",
          touchAction: "none",
          _active: { cursor: "grabbing" },
          _focusVisible: { outline: "2px solid var(--gs-ink-soft)", outlineOffset: "2px" },
        })}
        style={{
          left: `calc(${INSET}px + (100% - ${THUMB + INSET * 2}px) * ${value / 100})`,
          transition: dragging ? "none" : "left 200ms ease-out",
        }}
      >
        <ArrowRightIcon aria-hidden className={css({ display: "block" })} />
      </div>
    </div>
  );
}
