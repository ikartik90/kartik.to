import { describe, expect, it } from "vitest";
import { LEVELS } from "../levels";
import { RADIUS_UTILITIES, ROUND_CORNERS, roundedCorner } from "../radius";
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

/** Follows a token to the palette step it lands on in one look. */
function resolve(
  path: string,
  look: "base" | "_newline",
): string {
  const value = at(path) as string | Record<string, string>;
  const own = typeof value === "string" ? value : value[look];
  const reference = own.match(/^\{colors\.([\w.]+)\}$/)?.[1];
  if (!reference) return own;
  return /^(base|sky|slate|pink|orange)\./.test(reference)
    ? reference
    : resolve(reference, look);
}

describe("Newline's look", () => {
  const leaves = (tree: Tree, path: string[] = []): string[] =>
    Object.entries(tree).flatMap(([key, node]) =>
      key === "value" ? [path.join(".")] : leaves(node as Tree, [...path, key]),
    );
  const palette = (path: string) =>
    (path.split(".").reduce<Tree>((node, key) => node?.[key] as Tree, tokens.colors as unknown as Tree))
      ?.value as string | undefined;

  /** The value a token has in the look, every reference in it followed to a literal. */
  const literal = (value: string): string =>
    value.replace(/\{colors\.([\w.]+)\}/g, (_, path: string) => palette(path) ?? literal(own(path)));
  const own = (path: string) => {
    const value = at(path) as string | Record<string, string>;
    return typeof value === "string" ? value : value._newline;
  };

  it("draws every colour in oklch", () => {
    const found = [
      ...leaves(semanticTokens.colors as unknown as Tree).map((path) => [path, literal(own(path))]),
      ...["base", "sky", "weather", "cosmic"].flatMap((name) =>
        leaves(tokens.colors[name as keyof typeof tokens.colors] as unknown as Tree).map((step) => [
          `${name}.${step}`,
          palette(`${name}.${step}`)!,
        ]),
      ),
    ];
    expect(found.length).toBeGreaterThan(80);
    expect(found.filter(([, value]) => /#[0-9a-f]{3}|rgb|hsl/i.test(value))).toEqual([]);
  });
});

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
    const look = "_newline";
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
  });

  it("keeps the current look's pink", () => {
    expect(resolve("ink.accent.default", "base")).toBe("pink.400");
    expect(resolve("outline.focus", "base")).toBe("pink.400");
  });

  it.each(["base", "_newline"] as const)(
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
  it("grows a radius step to the squircle that cuts as much, and keeps a pill round", () => {
    expect(roundedCorner("var(--radii-md)")).toEqual({
      borderRadius: "calc(var(--radii-md) * var(--corner-grow))",
      cornerShape: "var(--corner-shape)",
    });
    expect(roundedCorner("var(--radii-full)")).toEqual({
      borderRadius: "var(--radii-full)",
      cornerShape: "round",
    });
    expect(roundedCorner("8px")).toEqual({ borderRadius: "8px" });
  });

  it("gives one corner of a box the same", () => {
    expect(RADIUS_UTILITIES.borderStartStartRadius.transform("inherit")).toEqual({
      borderStartStartRadius: "inherit",
      cornerStartStartShape: "inherit",
    });
    expect(RADIUS_UTILITIES.borderTopRadius.transform("0")).toEqual({
      borderTopLeftRadius: "0",
      borderTopRightRadius: "0",
    });
  });

  it("leaves a browser without squircles its round corners, at the tokens' own radii", () => {
    expect(ROUND_CORNERS["--corner-shape"]).toBe("round");
    expect(ROUND_CORNERS["--corner-grow"]).toBe("1");
  });

  it("leaves a round button to its look: a circle in the current one", () => {
    expect(roundedCorner("var(--radii-round-button)")).toHaveProperty(
      "cornerShape",
      "var(--round-button-shape)",
    );
  });
});

describe("the control heights", () => {
  it.each(["toolbar", "button", "inputSm", "input", "inputLg"] as const)(
    "makes a %s 32px in Newline's look",
    (part) => {
      expect(semanticTokens.sizes[part].value._newline).toBe("{spacing.3xl}");
      expect(tokens.spacing["3xl"].value).toBe("32px");
    },
  );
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
    ["toolbar", "md", "xl"],
    ["popover", "md", "xl"],
  ] as const)(
    "cuts a %s at %s, and at %s in Newline's look",
    (part, current, newline) => {
      const { value } = semanticTokens.radii[part];
      expect(value.base).toBe(`{radii.${current}}`);
      expect(value._newline).toBe(`{radii.${newline}}`);
    },
  );

  it("cuts a dialog at 8px in both looks", () => {
    expect(semanticTokens.radii.dialog.value).toBe("{radii.md}");
    expect(tokens.spacing.md.value).toBe("8px");
  });

  it("holds Newline's largest step", () => {
    expect(tokens.radii["3xl"].value).toBe("28px");
  });
});
