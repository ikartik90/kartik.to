/**
 * A squircle cuts less off a corner than a circle of its radius. This is how much larger its radius has to be to cut as
 * much, measured along the corner's diagonal, for the superellipse of `k` (2 is a squircle, 1 a circle).
 */
const grownBy = (k: number) => `calc((1 - pow(0.5, 1 / 2)) / (1 - pow(0.5, 1 / pow(2, ${k}))))`;

/** The corners a browser that can't draw a squircle has: round, at the token's own radius. */
export const ROUND_CORNERS = {
  "--corner-shape": "round",
  "--corner-grow": "1",
  "--round-button-shape": "round",
};

export const SQUIRCLE_SUPPORT = "@supports (corner-shape: superellipse(2))";

/** For `ridingClip`, which needs `shape()` as well. */
export const SQUIRCLE_CLIP_SUPPORT =
  "@supports (corner-shape: superellipse(2)) and (clip-path: shape(from 0 0, line to 1px 1px))";

export const SQUIRCLE_CORNERS = {
  "--corner-shape": "superellipse(2)",
  "--corner-grow": grownBy(2),
};

const STEP = /^var\(--radii-(?!full\))[\w-]+\)$/;

/** Any radius with the site's corner, the token itself staying the radius of the circle it looks like. */
export const cornerOf = (radius: string) => ({
  borderRadius: `calc(${radius} * var(--corner-grow))`,
  cornerShape: "var(--corner-shape)",
});

/** Every radius token takes the site's corner; a pill stays round, a value written by hand as written. */
export function roundedCorner(value: string) {
  // A circle in the current look, so it says for itself.
  if (value === "var(--radii-round-button)")
    return { ...cornerOf(value), cornerShape: "var(--round-button-shape)" };
  if (STEP.test(value)) return cornerOf(value);
  if (value === "inherit") return { borderRadius: value, cornerShape: "inherit" };
  if (value === "var(--radii-full)") return { borderRadius: value, cornerShape: "round" };
  return { borderRadius: value };
}

/**
 * A clip `--ride-x` and `--ride-y` in from a box's edges with the site's corner, for an edge that moves: `clip-path` draws
 * `inset()`'s corners round whatever the box's `corner-shape`. Each corner is the squircle's superellipse as two curves,
 * within 0.03% of the radius.
 */
export function ridingClip(radius: string) {
  const [x, y] = ["var(--ride-x, 0px)", "var(--ride-y, 0px)"];
  const near = (inset: string) => (share: number) => `calc(${inset} + ${radius} * var(--corner-grow) * ${share})`;
  const far = (inset: string) => (share: number) => `calc(100% - ${inset} - ${radius} * var(--corner-grow) * ${share})`;
  const [left, right, top, bottom] = [near(x), far(x), near(y), far(y)];
  type Side = typeof left;
  // From the end of one edge, round the corner, to the start of the next. `upright`: whether that first edge is.
  const corner = (across: Side, down: Side, upright: boolean) => {
    const [c1, c2, middle, c3, c4, end] = [
      [0.625, 0],
      [0.3291, -0.0109],
      [0.1591, 0.1591],
      [-0.0109, 0.3291],
      [0, 0.625],
      [0, 1],
    ].map(([a, b]) => (upright ? `${across(b)} ${down(a)}` : `${across(a)} ${down(b)}`));
    return `curve to ${middle} with ${c1} / ${c2}, curve to ${end} with ${c3} / ${c4}`;
  };
  const squircle = [
    `from ${left(1)} ${top(0)}`,
    `line to ${right(1)} ${top(0)}`,
    corner(right, top, false),
    `line to ${right(0)} ${bottom(1)}`,
    corner(right, bottom, true),
    `line to ${left(1)} ${bottom(0)}`,
    corner(left, bottom, false),
    `line to ${left(0)} ${top(1)}`,
    corner(left, top, true),
    "close",
  ].join(", ");
  return {
    clipPath: `inset(${y} ${x} round ${radius})`,
    [SQUIRCLE_CLIP_SUPPORT]: { clipPath: `shape(${squircle})` },
  };
}

/** The same for some of a box's corners. */
const someCorners = (...corners: string[]) => ({
  transform: (value: string) => {
    const { borderRadius, cornerShape } = roundedCorner(value) as ReturnType<typeof cornerOf>;
    return Object.fromEntries(
      corners.flatMap((corner) => [
        [`border${corner}Radius`, borderRadius],
        ...(cornerShape ? [[`corner${corner}Shape`, cornerShape]] : []),
      ]),
    );
  },
});

export const RADIUS_UTILITIES = {
  ridingClip: { className: "riding-clip", values: "radii", transform: ridingClip },
  borderRadius: {
    className: "bdr",
    shorthand: "rounded",
    values: "radii",
    group: "Border Radius" as const,
    transform: roundedCorner,
  },
  borderTopRadius: someCorners("TopLeft", "TopRight"),
  borderBottomRadius: someCorners("BottomLeft", "BottomRight"),
  borderTopLeftRadius: someCorners("TopLeft"),
  borderTopRightRadius: someCorners("TopRight"),
  borderBottomLeftRadius: someCorners("BottomLeft"),
  borderBottomRightRadius: someCorners("BottomRight"),
  borderStartStartRadius: someCorners("StartStart"),
  borderStartEndRadius: someCorners("StartEnd"),
  borderEndStartRadius: someCorners("EndStart"),
  borderEndEndRadius: someCorners("EndEnd"),
};
