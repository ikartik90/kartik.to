export type Point = [number, number];

export interface Fixture {
  x: number;
  y: number;
  width: number;
  height: number;
  shelf?: string;
}

export const FLOOR = { width: 468, height: 332 };

const row = (y: number, xs: number[], shelves: Record<number, string> = {}): Fixture[] =>
  xs.map((x) => ({ x, y, width: 60, height: 32, shelf: shelves[x] }));

export const FIXTURES: Fixture[] = [
  ...row(0, [0, 68, 136, 204, 272, 340, 408], { 408: "X-123-A" }),
  ...row(52, [0, 68, 136, 272, 340, 408], { 272: "X-077-C", 340: "X-079-A" }),
  ...row(124, [0, 108, 176, 284], { 0: "K-012-C" }),
  ...row(300, [0, 108, 176, 244, 352], { 176: "M-003-B" }),
  ...[
    [46, 198],
    [86, 198],
    [220, 198],
    [260, 198],
    [352, 164],
  ].map(([x, y]) => ({ x, y, width: 32, height: 60 })),
];

/** The aisle walk past every mapped shelf, from the kids' end to the stockroom. */
export const WALKWAY: Point[] = [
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
];

/** Where each mapped shelf meets the walkway, as an index into it. */
export const STOPS: Record<string, number> = {
  "K-012-C": 0,
  "M-003-B": 2,
  "X-077-C": 6,
  "X-079-A": 7,
  "X-123-A": 9,
};

/** The stretch of walkway between the first and last of these shelves on the map. */
export function routeThrough(shelves: string[]): Point[] {
  const stops = [...new Set(shelves.map((shelf) => STOPS[shelf]).filter((stop) => stop !== undefined))];
  if (stops.length < 2) return [];
  return WALKWAY.slice(Math.min(...stops), Math.max(...stops) + 1);
}
