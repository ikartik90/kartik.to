import { describe, expect, it } from "vitest";
import { viewOf, wholeView } from "../camera";

const WINDOW = { width: 1440, height: 900 };

describe("wholeView", () => {
  it("covers the room with the window", () => {
    expect(wholeView({ width: 720, height: 300 }, WINDOW)).toEqual({ scale: 0.5, x: 0, y: 0 });
    expect(wholeView({ width: 360, height: 450 }, WINDOW).scale).toBe(0.5);
  });
});

describe("viewOf", () => {
  it("shows the part whole and centred", () => {
    const { scale, x, y } = viewOf({ width: 400, height: 300 }, { x: 400, y: 200, width: 800, height: 400 });
    expect(scale).toBe(0.5);
    expect(x + 800 * scale).toBe(200);
    expect(y + 400 * scale).toBe(150);
  });
});
