import { describe, expect, it } from "vitest";
import { routeThrough } from "../floor";

describe("the walk between a carton's shelves", () => {
  it("runs through all five of carton 3's shelves as the Figma draws it", () => {
    expect(routeThrough(["M-003-B", "X-077-C", "K-012-C", "X-079-A", "X-123-A"])).toEqual([
      [30, 163],
      [30, 293],
      [206, 293],
      [206, 180],
      [259, 180],
      [259, 45],
      [302, 45],
      [370, 45],
      [438, 45],
      [438, 39],
    ]);
  });

  it("starts and stops at the first and last shelf a carton uses", () => {
    expect(routeThrough(["M-003-B", "X-077-C"])).toEqual([
      [206, 293],
      [206, 180],
      [259, 180],
      [259, 45],
      [302, 45],
    ]);
  });

  it("draws no walk for one shelf, and skips shelves off the map", () => {
    expect(routeThrough(["M-003-B", "M-003-A"])).toEqual([]);
  });
});
