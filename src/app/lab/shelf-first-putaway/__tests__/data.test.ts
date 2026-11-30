import { describe, expect, it } from "vitest";
import { isValidUpc } from "../barcode";
import { CARTONS, PRODUCT, PRODUCTS, SHELF, UNKNOWN_SHELF, ago } from "../data";

describe("static shipment data", () => {
  it("keeps the Figma's item codes", () => {
    for (const upc of ["198967641692", "199780415019", "199780415224", "198960345337"]) {
      expect(PRODUCT[upc]).toBeDefined();
    }
  });

  it("gives every product a valid UPC-A code", () => {
    expect(PRODUCTS.filter((product) => !isValidUpc(product.upc))).toEqual([]);
  });

  it("packs twelve catalogued units in each of six cartons", () => {
    expect(CARTONS).toHaveLength(6);
    for (const carton of CARTONS) {
      expect(carton.lines.reduce((sum, line) => sum + line.units, 0)).toBe(12);
      expect(carton.lines.every((line) => PRODUCT[line.upc])).toBe(true);
    }
  });

  it("plans every unit onto a shelf the system knows", () => {
    for (const line of CARTONS.flatMap((carton) => carton.lines)) {
      expect(Object.values(line.plan).reduce((sum, units) => sum + units, 0)).toBe(line.units);
      expect(Object.keys(line.plan).filter((code) => !SHELF[code])).toEqual([]);
    }
    expect(SHELF[UNKNOWN_SHELF]).toBeUndefined();
  });

  it("packs every carton with the Figma's carton 3, split across the same shelves", () => {
    for (const carton of CARTONS) {
      expect(carton.lines.map((line) => line.upc)).toEqual(["198967641692", "199780415019", "199780415224", "198960345337"]);
      expect(carton.lines.map((line) => line.plan)).toEqual([
        { "M-003-B": 2, "X-077-C": 1 },
        { "M-003-B": 1, "X-079-A": 2 },
        { "K-012-C": 2, "X-123-A": 1 },
        { "M-003-B": 2, "X-077-C": 1 },
      ]);
    }
  });
});

describe("how long ago a unit went onto its shelf", () => {
  it("counts minutes back from the handheld's clock", () => {
    expect(ago("8:44 AM")).toBe("12 min ago");
  });

  it("calls a unit shelved since the prototype opened just now", () => {
    expect(ago(undefined)).toBe("Just now");
  });
});
