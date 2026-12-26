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
