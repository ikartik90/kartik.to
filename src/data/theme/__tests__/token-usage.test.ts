import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { COLOR_UTILITIES } from "../color-mix";
import { semanticTokens } from "../semantic-tokens";
import { tokens } from "../tokens";

// A colour that names no token compiles and paints nothing, or the wrong thing, so only a scan of the source finds it.

const SRC = join(process.cwd(), "src");
const FILES = (readdirSync(SRC, { recursive: true }) as string[])
  .filter(
    (file) =>
      /\.(tsx?|css)$/.test(file) &&
      !file.includes("__tests__") &&
      !file.startsWith(join("data", "theme")),
  )
  .map((file) => join(SRC, file))
  .map((path) => ({
    file: relative(SRC, path),
    source: readFileSync(path, "utf8"),
  }));

type Tree = { [key: string]: unknown };

const names = (tree: Tree, path: string[] = []): string[] =>
  Object.entries(tree).flatMap(([key, value]) =>
    key === "value" ? [path.join(".")] : names(value as Tree, [...path, key]),
  );
const KNOWN = new Set([
  ...names(tokens.colors),
  ...names(semanticTokens.colors as unknown as Tree),
]);

const kebab = (name: string) =>
  name
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/([a-z])(\d)/g, "$1$2")
    .toLowerCase()
    .replaceAll(".", "-");
const KNOWN_VARS = new Set([...KNOWN].map(kebab));

/** Every match of `pattern`'s first group, with the file it is in. */
const uses = (pattern: RegExp) =>
  FILES.flatMap(({ file, source }) =>
    [...source.matchAll(pattern)].map((match) => ({ file, name: match[1] })),
  );

// A quoted token, or one inside `token(colors.…)`.
const ROLE = "(?:bg|ink|divider|border|outline|shadow|pinned)\\.[\\w.]+";
const quoted = uses(new RegExp(`["'](${ROLE})(?:/\\d+)?["']`, "g"));
const called = uses(/token\(colors\.([\w.]+)\)/g);
const vars = uses(/--colors-([\w-]+)/g);

describe("token usage", () => {
  it("finds the site's colours", () => {
    expect(quoted.length).toBeGreaterThan(200);
    expect(vars.length).toBeGreaterThan(50);
  });

  it("names no colour the theme doesn't hold", () => {
    expect(
      [...quoted, ...called].filter(({ name }) => !KNOWN.has(name)),
    ).toEqual([]);
    expect(vars.filter(({ name }) => !KNOWN_VARS.has(name))).toEqual([]);
  });

  it("draws in system tokens, never a primitive or a palette", () => {
    const primitive =
      /^(?:(?:bg|ink|divider)[.-](?:\d|highlight)|(?:base|sky|slate|pink|orange)[.-]\d+)$/;
    expect(
      [...quoted, ...called, ...vars].filter(({ name }) =>
        primitive.test(name),
      ),
    ).toEqual([]);
    expect(uses(/["']((?:base|sky|slate|pink|orange)\.\d+)["']/g)).toEqual([]);
  });

  it("raises what stands on a sheet through `level`, never by hand", () => {
    expect(
      uses(/["'](--colors-bg-(?:field|button|shell)-[\w-]+)["']\s*:/g),
    ).toEqual([]);
  });

  it("has one theme, light, whatever the visitor's device asks for", () => {
    expect(
      uses(/(\b_dark\b|prefers-color-scheme|setAttribute\(["']data-theme)/g),
    ).toEqual([]);
  });

  it("draws every divider at the look's width", () => {
    expect(
      uses(/(border\w*Width: "[^"]*token\(spacing\.3xs\)[^"]*")/g),
    ).toEqual([]);
  });

  it("mixes the site's colours in the look's own space, never one written out", () => {
    const site = FILES.flatMap(({ file, source }) =>
      [...source.matchAll(/color-mix\(in (?:srgb|oklab|oklch), *([^ ]+)/g)].map((match) => `${file}: ${match[1]}`),
    );
    // The case study prototypes keep their product's own colours.
    expect(site.filter((use) => !/--sw-|browser-bar/.test(use))).toEqual([]);
  });

  it("gives a `color/50` only to a property that mixes it so", () => {
    const properties = uses(new RegExp(`(\\w+): ["']${ROLE}/\\d+["']`, "g"))
      .map(({ name }) => name)
      .filter((name) => name !== "DIMMED_INK");
    expect(properties.filter((name) => !(name in COLOR_UTILITIES))).toEqual([]);
  });
});
