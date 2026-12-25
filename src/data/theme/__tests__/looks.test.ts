import { describe, expect, it } from "vitest";
import { LEVELS } from "../levels";
import { roundedCorner } from "../radius";
import { semanticTokens } from "../semantic-tokens";
import { tokens } from "../tokens";
import { NEWLINE_TYPE_SIZES, TYPE_SIZES } from "../type-sizes";

type Tree = { [key: string]: Tree | string };

const at = (path: string) =>
  path
    .split(".")
    .reduce<Tree>(
      (node, key) => node[key] as Tree,
      semanticTokens.colors as unknown as Tree,
    ).value;

/** Follows a token to the palette step it lands on in one look and theme. */
function resolve(
  path: string,
  look: "base" | "_dark" | "_newline" | "_newlineDark",
): string {
  const value = at(path) as string | Record<string, string>;
  const own = typeof value === "string" ? value : value[look];
  const reference = own.match(/^\{colors\.([\w.]+)\}$/)?.[1];
  if (!reference) return own;
  return /^(base|sky|slate|pink|orange)\./.test(reference)
    ? reference
    : resolve(reference, look);
}

const LOOKS = {
  current: ["base", "_dark"],
  newline: ["_newline", "_newlineDark"],
} as const;

describe("the palettes", () => {
  it("hold ten steps each", () => {
    const steps = [
      "50",
      "100",
      "200",
      "300",
      "400",
      "500",
      "600",
      "700",
      "800",
      "900",
    ];
    for (const name of ["base", "sky", "slate", "pink", "orange"] as const) {
      expect(Object.keys(tokens.colors[name])).toEqual(steps);
    }
  });
});

describe("the looks", () => {
  it("draws Newline's in its greys and blue alone", () => {
    for (const look of LOOKS.newline) {
      for (const name of [
        "bg.0",
        "bg.1",
        "bg.2",
        "bg.3",
        "bg.4",
        "ink.0",
        "ink.1",
        "ink.2",
        "ink.3",
        "ink.4",
      ]) {
        expect(resolve(name, look)).toMatch(/^base\./);
      }
      for (const name of [
        "bg.highlight",
        "ink.highlight",
        "divider.highlight",
      ]) {
        expect(resolve(name, look)).toMatch(/^sky\./);
      }
      expect(at("bg.emphasis")[look as never]).not.toMatch(/pink|orange/);
    }
  });

  it("keeps the current look's pink in light and orange in dark", () => {
    expect(resolve("ink.accent.default", "base")).toBe("pink.400");
    expect(resolve("ink.accent.default", "_dark")).toBe("orange.200");
    expect(resolve("outline.focus", "base")).toBe("pink.400");
  });

  it.each(Object.values(LOOKS).flat())(
    "steps the surfaces apart in %s",
    (look) => {
      const steps = ["bg.0", "bg.1", "bg.2", "bg.3", "bg.4"].map((name) =>
        resolve(name, look),
      );
      expect(new Set(steps).size).toBe(steps.length);
      expect(resolve("bg.canvas", look)).toBe(steps[0]);
      expect(resolve("bg.sheet", look)).toBe(steps[1]);
    },
  );

  it("sizes every text style in both", () => {
    expect(Object.keys(NEWLINE_TYPE_SIZES)).toEqual(Object.keys(TYPE_SIZES));
  });
});

describe("levels", () => {
  it("stand a field on a sheet one surface up, and its press two", () => {
    expect(LEVELS["1"]["--colors-bg-field-default"]).toBe("var(--colors-bg-2)");
    expect(LEVELS["1"]["--colors-bg-field-pressed"]).toBe("var(--colors-bg-3)");
    expect(LEVELS["2"]["--colors-bg-field-pressed"]).toBe("var(--colors-bg-4)");
  });
});

describe("roundedCorner", () => {
  it("gives a radius step the look's corner and keeps a pill round", () => {
    expect(roundedCorner("var(--radii-md)")).toEqual({
      borderRadius: "var(--radii-md)",
      cornerShape: "var(--corner-shape)",
    });
    expect(roundedCorner("var(--radii-full)").cornerShape).toBe("round");
    expect(roundedCorner("8px")).toEqual({ borderRadius: "8px" });
  });
});

describe("the corners", () => {
  // Newline's own, part for part (its `rounded-*` classes); the current look keeps the site's.
  it.each([
    ["button", "md", "lg"],
    ["iconButton", "sm", "xl"],
    ["roundButton", "full", "xxl"],
    ["field", "sm", "lg"],
    ["row", "sm", "lg"],
    ["card", "md", "lg"],
    ["toolbar", "md", "lg"],
    ["popover", "md", "xl"],
    ["dialog", "md", "3xl"],
  ] as const)(
    "cuts a %s at %s, and at %s in Newline's look",
    (part, current, newline) => {
      const { value } = semanticTokens.radii[part];
      expect(value.base).toBe(`{radii.${current}}`);
      expect(value._newline).toBe(`{radii.${newline}}`);
      expect(roundedCorner(`var(--radii-${part})`)).toHaveProperty(
        "cornerShape",
        "var(--corner-shape)",
      );
    },
  );

  it("holds Newline's largest step", () => {
    expect(tokens.radii["3xl"].value).toBe("28px");
  });
});
