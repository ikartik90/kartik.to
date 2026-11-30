import { useSyncExternalStore } from "react";

/** Minutes and seconds through the first hour, then the Figma's hours and minutes. */
export function formatElapsed(ms: number) {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return hours ? `${hours}h ${minutes}m` : `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`;
}

const everySecond = (tick: () => void) => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
};
const idle = () => () => {};

/** How long the task has run, ticking each second; null until it starts. */
export function useElapsed(startedAt: number | null) {
  // Whole seconds, so React reads the same value twice within a render.
  const seconds = useSyncExternalStore(
    startedAt === null ? idle : everySecond,
    () => (startedAt === null ? 0 : Math.floor((Date.now() - startedAt) / 1000)),
    () => 0,
  );
  return startedAt === null ? null : formatElapsed(seconds * 1000);
}
