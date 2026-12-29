import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useBeats, useTween } from "../use-beats";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const tick = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

describe("useBeats", () => {
  const beats = [100, 200, 300];
  const setup = (playing: boolean, reduced = false) =>
    renderHook((props) => useBeats(beats, { ...props, still: 2 }), { initialProps: { playing, reduced } });

  it("rests on its still until it plays", () => {
    const { result } = setup(false);
    tick(5000);
    expect(result.current).toBe(2);
  });

  it("goes round, each beat lasting its own time", () => {
    const { result } = setup(true);
    tick(299);
    expect(result.current).toBe(2);
    tick(1);
    expect(result.current).toBe(0);
    tick(100);
    expect(result.current).toBe(1);
    tick(200);
    expect(result.current).toBe(2);
  });

  it("holds where it is when paused, and goes on from there", () => {
    const { result, rerender } = setup(true);
    tick(300);
    rerender({ playing: false, reduced: false });
    tick(5000);
    expect(result.current).toBe(0);
    rerender({ playing: true, reduced: false });
    tick(100);
    expect(result.current).toBe(1);
  });

  it("shows its still when motion is reduced, wherever it was", () => {
    const { result, rerender } = setup(true);
    tick(300);
    rerender({ playing: true, reduced: true });
    expect(result.current).toBe(2);
    tick(5000);
    expect(result.current).toBe(2);
  });
});

describe("useTween", () => {
  it("starts on its target, then travels to each next one and lands on it exactly", () => {
    const { result, rerender } = renderHook(({ to }) => useTween(to, 500), { initialProps: { to: [0, 10] } });
    expect(result.current).toEqual([0, 10]);
    rerender({ to: [10, 0] });
    tick(250);
    expect(result.current[0]).toBeGreaterThan(0);
    expect(result.current[0]).toBeLessThan(10);
    tick(400);
    expect(result.current).toEqual([10, 0]);
  });
});
