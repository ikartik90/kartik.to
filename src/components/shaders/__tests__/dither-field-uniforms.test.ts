import { describe, expect, it } from "vitest";
import { SHADER_SPECS } from "@/data/shader-specs";
import {
  DEFAULT_DITHER_FIELD,
  DITHER_FIELD_GRIDS,
  DITHER_FIELD_MAX_COLORS,
  DITHER_FIELD_MAX_WAVES,
  DITHER_FIELD_SHAPES,
  ditherCells,
  toDitherFieldUniforms,
} from "../dither-field-uniforms";

const uniforms = (params = {}) => toDitherFieldUniforms({ ...DEFAULT_DITHER_FIELD, ...params });

describe("toDitherFieldUniforms", () => {
  it("fills the colour array to its length but counts only the colours given", () => {
    const { u_colors, u_colorsCount } = uniforms({ colors: ["#000000", "#FFFFFF"] });
    expect(u_colorsCount).toBe(2);
    expect(u_colors).toHaveLength(DITHER_FIELD_MAX_COLORS);
    expect(u_colors[5]).toEqual([1, 1, 1, 1]);
  });

  it("still has a colour when given none", () => {
    expect(uniforms({ colors: [] }).u_colorsCount).toBe(1);
  });

  it("reads lengths as percentages and angles as degrees", () => {
    const sent = uniforms({ waveTop: 40, shapeTurn: 180, colorAngle: 90 });
    expect(sent.u_waveTop).toBeCloseTo(0.4);
    expect(sent.u_shapeTurn).toBeCloseTo(Math.PI);
    expect(sent.u_colorAngle).toBeCloseTo(Math.PI / 2);
  });

  it("sends a shape and a grid as their place in the list, and none for one it doesn't know", () => {
    expect(uniforms({ shape: "curl", grid: "panes" })).toMatchObject({ u_shape: 2, u_grid: 3 });
    expect(uniforms({ shape: "cube", grid: "hex" })).toMatchObject({ u_shape: 0, u_grid: 0 });
  });

  it("never sends a zero the shader would divide by", () => {
    const sent = uniforms({ depth: 0, softness: 0, shapeSize: 0, tones: 0, gridSize: 0 });
    for (const key of ["u_depth", "u_softness", "u_shapeSize", "u_gridSize"] as const) {
      expect(sent[key], key).toBeGreaterThan(0);
    }
    expect(sent.u_tones).toBeGreaterThan(1);
  });
});

describe("the Dither Field controls", () => {
  const spec = SHADER_SPECS.ditherField;
  const control = (key: string) => spec.controls.find((one) => one.key === key);
  const options = (key: string) => {
    const found = control(key);
    return found?.kind === "select" ? found.options.map((option) => option.value) : [];
  };

  it("offer every parameter the shader takes", () => {
    const taken = Object.keys(DEFAULT_DITHER_FIELD);
    const offered = [
      "colors",
      ...spec.extraColors.map((extra) => extra.key),
      ...spec.controls.map((one) => one.key),
    ];
    expect(taken.filter((key) => !offered.includes(key))).toEqual([]);
  });

  it("stay within what the shader can draw", () => {
    expect(options("shape")).toEqual([...DITHER_FIELD_SHAPES]);
    expect(options("grid")).toEqual([...DITHER_FIELD_GRIDS]);
    expect(spec.maxColors).toBe(DITHER_FIELD_MAX_COLORS);
    expect(control("waves")).toMatchObject({ max: DITHER_FIELD_MAX_WAVES });
  });
});

describe("ditherCells", () => {
  it("covers the box with whole cells", () => {
    expect(ditherCells(101, 50, 2, 1, 1e6)).toEqual({ width: 102, height: 50, count: 51 * 25 });
  });

  it("keeps a cell on whole device pixels", () => {
    const { width } = ditherCells(300, 300, 1, 1.5, 1e6);
    expect((width * 1.5) % 2).toBe(0);
  });

  it("grows the cells rather than draw more than it may", () => {
    const { count, width, height } = ditherCells(1000, 1000, 1, 1, 250_000);
    expect(count).toBeLessThanOrEqual(250_000);
    expect(width).toBeGreaterThanOrEqual(1000);
    expect(height).toBeGreaterThanOrEqual(1000);
  });
});
