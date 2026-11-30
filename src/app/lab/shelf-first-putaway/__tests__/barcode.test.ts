import { describe, expect, it } from "vitest";
import {
  code128,
  formatUpc,
  isValidUpc,
  upcA,
  upcCheckDigit,
} from "../barcode";

const widths = (modules: string) =>
  (modules.match(/1+|0+/g) ?? []).map((run) => run.length).join("");

describe("upcCheckDigit", () => {
  it("weights odd positions by three", () => {
    expect(upcCheckDigit("03600029145")).toBe(2);
    expect(upcCheckDigit("19896764169")).toBe(2);
    expect(upcCheckDigit("19896034533")).toBe(7);
  });
});

describe("isValidUpc", () => {
  it("accepts twelve digits ending in their check digit", () => {
    expect(isValidUpc("199780415019")).toBe(true);
    expect(isValidUpc("199780415018")).toBe(false);
    expect(isValidUpc("19978041501")).toBe(false);
    expect(isValidUpc("M-003-B")).toBe(false);
  });
});

describe("formatUpc", () => {
  it("groups the number system, two halves and check digit", () => {
    expect(formatUpc("199780415224")).toBe("1 99780 41522 4");
  });
});

describe("upcA", () => {
  const bars = upcA("036000291452");

  it("spans 95 modules between guards", () => {
    expect(bars.modules).toHaveLength(95);
    expect(bars.modules.slice(0, 3)).toBe("101");
    expect(bars.modules.slice(45, 50)).toBe("01010");
    expect(bars.modules.slice(-3)).toBe("101");
  });

  it("writes the left half in L codes and the right in R codes", () => {
    expect(bars.modules.slice(3, 10)).toBe("0001101");
    expect(bars.modules.slice(10, 17)).toBe("0111101");
    expect(bars.modules.slice(85, 92)).toBe("1101100");
  });

  it("marks guard modules and the outer digits as tall", () => {
    expect(bars.tall.slice(0, 3)).toEqual([true, true, true]);
    expect(bars.tall.slice(3, 10).every(Boolean)).toBe(true);
    expect(bars.tall[10]).toBe(false);
    expect(bars.tall.slice(45, 50).every(Boolean)).toBe(true);
    expect(bars.tall[84]).toBe(false);
    expect(bars.tall.slice(85).every(Boolean)).toBe(true);
  });

  it("refuses a code with the wrong check digit", () => {
    expect(() => upcA("036000291453")).toThrow();
  });
});

describe("code128", () => {
  const modules = code128("M-003-B");

  it("opens with Start B and closes with the stop pattern", () => {
    expect(widths(modules.slice(0, 11))).toBe("211214");
    expect(widths(modules.slice(-13))).toBe("2331112");
  });

  it("encodes each character as an eleven-module symbol", () => {
    expect(modules).toHaveLength(11 * (1 + 7 + 1) + 13);
    expect(widths(modules.slice(11, 22))).toBe("113123");
  });

  it("closes the data with its mod 103 checksum", () => {
    expect(widths(modules.slice(-24, -13))).toBe("111242");
  });

  it("gives every Code Set B character eleven modules", () => {
    const printable = Array.from({ length: 95 }, (_, index) =>
      String.fromCharCode(32 + index),
    ).join("");
    expect(code128(printable)).toHaveLength(11 * (1 + 95 + 1) + 13);
  });

  it("refuses characters outside Code Set B", () => {
    expect(() => code128("é")).toThrow();
  });
});
