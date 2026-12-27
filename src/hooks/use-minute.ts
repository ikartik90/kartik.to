"use client";

import { useSyncExternalStore } from "react";

const MINUTE_MS = 60_000;

const thisMinute = () => Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS;

function subscribe(onChange: () => void): () => void {
  let timer: ReturnType<typeof setTimeout>;
  const tick = () => {
    timer = setTimeout(() => {
      onChange();
      tick();
    }, MINUTE_MS - (Date.now() % MINUTE_MS));
  };
  tick();
  // A sleeping tab runs no timers, so it catches up when it is looked at again.
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/** The start of the current minute, in milliseconds; `null` on the server and while hydrating, whose minute may differ. */
export function useMinute(): number | null {
  return useSyncExternalStore(subscribe, thisMinute, () => null);
}
