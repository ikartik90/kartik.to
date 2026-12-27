// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMinute } from "../use-minute";

const at = (time: string) => Date.parse(`2026-12-26T${time}Z`);

describe("useMinute", () => {
  beforeEach(() => vi.useFakeTimers({ now: at("15:43:20") }));
  afterEach(() => vi.useRealTimers());

  it("turns over with the clock, not a minute after it was first read", () => {
    const { result } = renderHook(() => useMinute());
    expect(result.current).toBe(at("15:43:00"));
    act(() => void vi.advanceTimersByTime(39_999));
    expect(result.current).toBe(at("15:43:00"));
    act(() => void vi.advanceTimersByTime(1));
    expect(result.current).toBe(at("15:44:00"));
    act(() => void vi.advanceTimersByTime(60_000));
    expect(result.current).toBe(at("15:45:00"));
  });

  it("says nothing on the server, whose minute may not be the visitor's", () => {
    const Probe = () => <>{String(useMinute())}</>;
    expect(renderToString(<Probe />)).toBe("null");
  });

  it("stops with whatever was reading it", () => {
    renderHook(() => useMinute()).unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
