import { upcCheckDigit } from "./barcode";

export type ProductImage = "phantom" | "deepWater" | "darkMode";

export interface Product {
  upc: string;
  brand: string;
  name: string;
  image: ProductImage;
  colour: string;
  colourway: string;
  style: string;
  swatch: string;
  size: string;
}

export interface Shelf {
  code: string;
  section: string;
}

export interface CartonLine {
  upc: string;
  units: number;
  /** How many of the units each shelf takes. */
  plan: Record<string, number>;
}

export interface Carton {
  code: string;
  lines: CartonLine[];
}

const MODELS = {
  phantom: {
    name: "Nike Ja 4 ‘Phantom’ Basketball Shoe",
    colour: "White",
    colourway: "White / Black",
    style: "IM4135-100",
    swatch: "#f0f0f0",
  },
  deepWater: {
    name: "Nike Ja 4 ‘Deep Water’ Basketball Shoe",
    colour: "Diffused blue",
    colourway: "Diffused blue / Blackened blue",
    style: "JA9742-400",
    swatch: "#2f7eec",
  },
  darkMode: {
    name: "Nike Ja 4 ‘Dark Mode’ Basketball Shoe",
    colour: "Black",
    colourway: "Black / Anthracite",
    style: "FQ4796-001",
    swatch: "#141414",
  },
} satisfies Record<ProductImage, Partial<Product>>;

const upc = (stem: string) => `${stem}${upcCheckDigit(stem)}`;

const shoe = (stem: string, image: ProductImage, size: string): Product => ({
  upc: upc(stem),
  brand: "Nike",
  image,
  ...MODELS[image],
  size,
});

export const PRODUCTS: Product[] = [
  shoe("19896764169", "phantom", "11.5"),
  shoe("19978041501", "deepWater", "9.5"),
  shoe("19978041522", "deepWater", "6.5"),
  shoe("19896034533", "darkMode", "9.5"),
];

export const PRODUCT = Object.fromEntries(PRODUCTS.map((product) => [product.upc, product]));

const line = (stem: string, plan: Record<string, number>): CartonLine => ({
  upc: upc(stem),
  units: Object.values(plan).reduce((sum, units) => sum + units, 0),
  plan,
});

// Every carton holds the Figma's carton 3, so whichever one is started shows the same flow.
const LINES: CartonLine[] = [
  line("19896764169", { "M-003-B": 2, "X-077-C": 1 }),
  line("19978041501", { "M-003-B": 1, "X-079-A": 2 }),
  line("19978041522", { "K-012-C": 2, "X-123-A": 1 }),
  line("19896034533", { "M-003-B": 2, "X-077-C": 1 }),
];

export const CARTONS: Carton[] = [
  "FL4852NK5860402931",
  "KG2194RB3748365926",
  "GM3278PK8746128394",
  "DS4921LT2310847562",
  "QW8643RT5621389047",
  "AB1756MX9081723645",
].map((code) => ({ code, lines: LINES }));

const section = (name: string, codes: string[]): Shelf[] =>
  codes.map((code) => ({ code, section: name }));

export const SHELVES: Shelf[] = [
  ...section("Clearance section", ["C-001-K", "C-001-M", "C-001-W"]),
  ...section("FOH kids’ section", ["K-001-A", "K-001-B", "K-002-A", "K-002-B", "K-002-C", "K-012-C"]),
  ...section("FOH men’s section", ["M-001-A", "M-001-B", "M-002-A", "M-002-B", "M-003-A", "M-003-B"]),
  ...section("FOH women’s section", ["W-001-A", "W-001-B", "W-002-A"]),
  ...section("Stockroom", ["X-077-C", "X-079-A", "X-123-A"]),
];

export const SHELF = Object.fromEntries(SHELVES.map((shelf) => [shelf.code, shelf]));

/** A real label the store printed, for a shelf the system has never heard of. */
export const UNKNOWN_SHELF = "S-003-R";

export const HOLDING_SHELF = "Z-000-Z";

/** The handheld's clock, which the prototype holds still. */
export const CLOCK = "8:56 AM";

const minutes = (time: string) => {
  const [, hours, mins, half] = /^(\d+):(\d+) (AM|PM)$/.exec(time)!;
  return ((+hours % 12) + (half === "PM" ? 12 : 0)) * 60 + +mins;
};

/** A put-away's time against the clock; no time means it happened since the prototype opened. */
export const ago = (time: string | undefined) => (time ? `${minutes(CLOCK) - minutes(time)} min ago` : "Just now");

export const msBeforeClock = (time: string) => (minutes(CLOCK) - minutes(time)) * 60_000;

export const TASK = {
  title: "Sort and put away shipment #5638952NK",
  due: "Due today, 3:30 PM",
  /** When the scenarios that open partway through started it: 1h 11m before the clock, as the Figma has it. */
  started: "7:45 AM",
};

export const OTHER_TASK = {
  title: "Pick and pack BOPIS orders for Dec 1, 2026",
  due: "Due tomorrow, 8:00 AM",
  summary: "4 orders • 17 items",
};
