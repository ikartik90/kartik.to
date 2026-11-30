"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { cva } from "../../../../styled-system/css";
import { usePutaway } from "./store";

/** Where a sheet sits in the stack (0 is the top), and where the top sheet reports its height. */
export const SheetStack = createContext<{ depth: number; onFrontHeight: (height: number) => void }>({
  depth: 0,
  onFrontHeight: () => {},
});

const SLOP = 6;
const FLICK = 0.5;

export function shouldDismiss({ distance, height, velocity }: { distance: number; height: number; velocity: number }) {
  if (velocity <= -FLICK) return false;
  if (velocity >= FLICK) return true;
  return distance >= height / 3;
}

/** Controls and scrolled lists keep the pointer to themselves. */
function keepsItsOwnDrag(target: Element, sheet: Element) {
  if (target.closest("input, textarea, [role=slider]")) return true;
  for (let element: Element | null = target; element && element !== sheet; element = element.parentElement) {
    if (element.scrollTop > 0) return true;
  }
  return false;
}

const frameStyle = cva({
  base: {
    position: "absolute",
    insetInline: 0,
    bottom: 0,
    display: "flex",
    flexDirection: "column",
    maxHeight: "calc(100% - 20px)",
    overflow: "hidden",
    backgroundColor: "var(--gs-bar)",
    borderTop: "1px solid var(--gs-border)",
    borderRadius: "20px 20px 0 0",
    transformOrigin: "top center",
    outline: "none",
    // Compose's ModalBottomSheet: up from below its own height and back, on a 300ms FastOutSlowIn tween, as it settles.
    transition: "transform 300ms var(--gs-ease-standard), translate 300ms var(--gs-ease-standard)",
    _starting: { translate: "0 100%" },
    "[data-closing] > * > &": { translate: "0 100%" },
  },
  variants: {
    tone: {
      none: {},
      green: { borderTopColor: "var(--gs-green-wash)" },
      red: { borderTopColor: "var(--gs-red-wash)" },
    },
    full: { true: { top: "20px" } },
  },
});

interface Gesture {
  id: number;
  x: number;
  y: number;
  last: { y: number; t: number };
  speed: number;
  dragging: boolean;
}

/** A bottom sheet: steps back when another opens over it, and closes when dragged down. */
export function SheetFrame({
  label,
  tone = "none",
  full = false,
  children,
}: {
  label: string;
  tone?: "none" | "green" | "red";
  full?: boolean;
  children: ReactNode;
}) {
  const { dispatch } = usePutaway();
  const { depth, onFrontHeight } = useContext(SheetStack);
  const ref = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const dragged = useRef(false);
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);

  useLayoutEffect(() => {
    const sheet = ref.current;
    if (depth !== 0 || !sheet) return;
    onFrontHeight(sheet.offsetHeight);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => onFrontHeight(sheet.offsetHeight));
    observer.observe(sheet);
    return () => observer.disconnect();
  }, [depth, onFrontHeight]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (depth !== 0 || event.button !== 0) return;
    if (keepsItsOwnDrag(event.target as Element, event.currentTarget)) return;
    const start = { y: event.clientY, t: event.timeStamp };
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, last: start, speed: 0, dragging: false };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.dragging) {
      if (dy < -SLOP || Math.abs(dx) > Math.max(SLOP, dy)) gesture.current = null;
      if (dy <= SLOP || !gesture.current) return;
      drag.dragging = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      window.getSelection()?.removeAllRanges();
      setDragging(true);
    }
    const elapsed = event.timeStamp - drag.last.t;
    if (elapsed > 0) drag.speed = (event.clientY - drag.last.y) / elapsed;
    drag.last = { y: event.clientY, t: event.timeStamp };
    setOffset(Math.max(0, dy));
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    if (!drag.dragging) return;
    dragged.current = true;
    setDragging(false);
    const velocity = event.timeStamp - drag.last.t > 80 ? 0 : drag.speed;
    const distance = Math.max(0, event.clientY - drag.y);
    // A frame on, after the click this release fires: it slides on down from where it was let go.
    if (shouldDismiss({ distance, height: event.currentTarget.offsetHeight, velocity }))
      requestAnimationFrame(() => dispatch({ type: "closeSheet" }));
    else setOffset(0);
  };

  const onPointerCancel = () => {
    gesture.current = null;
    setDragging(false);
    setOffset(0);
  };

  const onClickCapture = (event: MouseEvent) => {
    if (!dragged.current) return;
    dragged.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const transform =
    depth > 0
      ? `translateY(calc(100% - var(--gs-front-height) - ${10 * depth}px)) scale(${1 - 0.09 * depth})`
      : offset
        ? `translateY(${offset}px)`
        : undefined;

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal
      tabIndex={-1}
      aria-label={label}
      data-covered={depth > 0 || undefined}
      className={frameStyle({ tone, full })}
      style={{
        transform,
        transition: dragging ? "none" : undefined,
        userSelect: dragging ? "none" : undefined,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClickCapture={onClickCapture}
    >
      {children}
    </div>
  );
}
