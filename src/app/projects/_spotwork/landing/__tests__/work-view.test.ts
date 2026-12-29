import { describe, expect, it } from "vitest";
import { workViewOf } from "../work-view";

describe("workViewOf", () => {
  it("shows the mosaic in Newline's look, unless the address asks for the cards", () => {
    expect(workViewOf("", "newline")).toBe("mosaic");
    expect(workViewOf("?look=newline&work=cards", "newline")).toBe("cards");
    expect(workViewOf("?work=other", "newline")).toBe("mosaic");
  });

  it("keeps the current look's cards", () => {
    expect(workViewOf("?look=current", null)).toBe("cards");
    expect(workViewOf("?look=current&work=mosaic", null)).toBe("cards");
  });
});
