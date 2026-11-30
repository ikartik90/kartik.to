import { describe, expect, it } from "vitest";
import { formatElapsed } from "../elapsed";

describe("a running task's time", () => {
  it("counts minutes and seconds through its first hour", () => {
    expect(formatElapsed(0)).toBe("0m 00s");
    expect(formatElapsed(65_000)).toBe("1m 05s");
    expect(formatElapsed(59 * 60_000 + 59_999)).toBe("59m 59s");
  });

  it("counts hours and minutes after that, as the Figma shows it", () => {
    expect(formatElapsed(71 * 60_000 + 30_000)).toBe("1h 11m");
  });

  it("reads a start a moment in the future as no time yet", () => {
    expect(formatElapsed(-500)).toBe("0m 00s");
  });
});
