"use client";

import {
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type Key,
  type ReactNode,
} from "react";
import { css } from "../../styled-system/css";

const contentsStyle = css({ display: "contents" });

const Closing = createContext(false);

/** Whether the `Presence` holding this is playing its way out. */
export const useClosing = () => useContext(Closing);

const keyOf = (node: ReactNode) => (isValidElement(node) ? node.key : null);

function Held({ id, closing, onGone, children }: { id: Key | null; closing: boolean; onGone: (id: Key | null) => void; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = root.current;
    if (!closing || !node) return;
    let live = true;
    const exits = (node.getAnimations?.({ subtree: true }) ?? []).filter(
      (animation) => animation.effect?.getComputedTiming().endTime !== Infinity,
    );
    if (!exits.length) {
      onGone(id);
      return;
    }
    Promise.allSettled(exits.map((animation) => animation.finished)).then(() => live && onGone(id));
    return () => {
      live = false;
    };
  }, [closing, id, onGone]);

  return (
    <Closing.Provider value={closing}>
      <div ref={root} className={contentsStyle} data-closing={closing ? "" : undefined}>
        {children}
      </div>
    </Closing.Provider>
  );
}

/**
 * Keeps what `children` drops (`{open && <Overlay />}`) on screen, marked `data-closing`, until the exit animations
 * inside it have run; one without any goes at once. A child given a new `key` comes in beside the old one as it leaves.
 */
export function Presence({ children }: { children: ReactNode }) {
  const [held, setHeld] = useState<ReactNode[]>(children ? [children] : []);
  const live = children ? keyOf(children) : undefined;

  let shown = held;
  if (children) {
    const at = held.findIndex((node) => keyOf(node) === live);
    if (at === -1) shown = [...held, children];
    else if (held[at] !== children) shown = held.with(at, children);
  }
  if (shown !== held) setHeld(shown);

  const drop = useCallback((id: Key | null) => setHeld((nodes) => nodes.filter((node) => keyOf(node) !== id)), []);

  return shown.map((node) => {
    const id = keyOf(node);
    return (
      <Held key={id ?? ""} id={id} closing={id !== live} onGone={drop}>
        {node}
      </Held>
    );
  });
}
