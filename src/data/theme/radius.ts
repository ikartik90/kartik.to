const STEP = /^var\(--radii-(?:xs|sm|md|lg|xl|xxl)\)$/;

/** Every radius step takes the look's corner (`--corner-shape`); a pill stays round, a value written by hand as written. */
export function roundedCorner(value: string) {
  if (STEP.test(value))
    return { borderRadius: value, cornerShape: "var(--corner-shape)" };
  if (value === "inherit")
    return { borderRadius: value, cornerShape: "inherit" };
  if (value === "var(--radii-full)")
    return { borderRadius: value, cornerShape: "round" };
  return { borderRadius: value };
}

export const RADIUS_UTILITIES = {
  borderRadius: {
    className: "bdr",
    shorthand: "rounded",
    values: "radii",
    group: "Border Radius" as const,
    transform: roundedCorner,
  },
};
