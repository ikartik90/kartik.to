"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

/**
 * The beat a tile's loop is on, each lasting its own ms. It rests on `still` until it's `playing`, holds where it is
 * when that stops, and with motion `reduced` is always `still`. `beats` must be stable.
 */
export function useBeats(
  beats: readonly number[],
  { playing, reduced, still }: { playing: boolean; reduced: boolean; still: number },
) {
  const [at, setAt] = useState(still);
  const goes = playing && !reduced;
  useEffect(() => {
    if (!goes) return;
    const timer = setTimeout(() => setAt((at + 1) % beats.length), beats[at]);
    return () => clearTimeout(timer);
  }, [at, beats, goes]);
  return reduced ? still : at;
}

const easeInOut = (t: number) => t * t * (3 - 2 * t);

/** `target`'s numbers, travelling to each new `target` over `ms`, for what CSS can't carry from one to the next. */
export function useTween(target: readonly number[], ms: number) {
  const [shown, setShown] = useState(target);
  const key = target.join();
  const settled = useRef(key);
  const ends = useEffectEvent(() => ({ from: shown, to: target }));
  useEffect(() => {
    if (settled.current === key) return;
    settled.current = key;
    const { from, to } = ends();
    let start: number | undefined;
    let frame = requestAnimationFrame(function step(now) {
      start ??= now;
      const t = Math.min((now - start) / ms, 1);
      setShown(t < 1 ? to.map((n, i) => from[i] + (n - from[i]) * easeInOut(t)) : to);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [key, ms]);
  return shown;
}
