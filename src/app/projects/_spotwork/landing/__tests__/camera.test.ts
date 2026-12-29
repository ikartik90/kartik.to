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
  it("shows the part whole and centred, with its margin", () => {
    const { scale, x, y } = viewOf({ width: 400, height: 300 }, WINDOW, { x: 400, y: 200, width: 600, height: 400 }, 50);
    expect(scale).toBeCloseTo(0.5);
    expect(x + 700 * scale).toBeCloseTo(200);
    expect(y + 400 * scale).toBeCloseTo(150);
  });

  it("never shows it larger than life", () => {
    expect(viewOf({ width: 800, height: 600 }, WINDOW, { x: 500, y: 300, width: 100, height: 100 }).scale).toBe(1);
  });

  it("keeps the window's edges out of the room", () => {
    const { scale, x, y } = viewOf({ width: 400, height: 400 }, WINDOW, { x: 1000, y: 0, width: 440, height: 440 });
    expect(x).toBeCloseTo(400 - 1440 * scale);
    expect(y).toBe(0);
    expect(viewOf({ width: 720, height: 200 }, WINDOW, { x: 0, y: 0, width: 1440, height: 900 }).scale).toBe(0.5);
  });
});
