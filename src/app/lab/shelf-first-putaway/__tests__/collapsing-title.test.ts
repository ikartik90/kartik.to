import { describe, expect, it } from "vitest";
import { collapsedFraction } from "../collapsing-title";

describe("collapsedFraction", () => {
  const heading = { top: 4, height: 64 };

  it("is 0 until the heading reaches the top of the scroll box", () => {
    expect(collapsedFraction({ scrolled: 0, ...heading })).toBe(0);
    expect(collapsedFraction({ scrolled: 4, ...heading })).toBe(0);
  });

  it("grows as the heading passes under the top", () => {
    expect(collapsedFraction({ scrolled: 36, ...heading })).toBe(0.5);
  });

  it("is 1 once the whole heading has gone under", () => {
    expect(collapsedFraction({ scrolled: 68, ...heading })).toBe(1);
    expect(collapsedFraction({ scrolled: 400, ...heading })).toBe(1);
  });
});
