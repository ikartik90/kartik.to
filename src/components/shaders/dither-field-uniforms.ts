import { getShaderColorFromString } from "@paper-design/shaders";

export const DITHER_FIELD_MAX_COLORS = 6;
/** The shader's wave loop runs to this; the count is clamped to it. */
export const DITHER_FIELD_MAX_WAVES = 10;

/** In the shader's order: each is sent as its index. */
export const DITHER_FIELD_SHAPES = ["none", "sun", "curl", "leaves", "veil", "rings"] as const;
export type DitherFieldShape = (typeof DITHER_FIELD_SHAPES)[number];

export const DITHER_FIELD_GRIDS = ["none", "points", "lines", "panes"] as const;
export type DitherFieldGrid = (typeof DITHER_FIELD_GRIDS)[number];

/** Lengths are percentages of the frame, `x` across and `y` down, unless said otherwise. */
export interface DitherFieldParams {
  /** Read along `colorAngle`, the first where it starts. */
  colors: string[];
  /** The crests and the open ground. */
  colorLight: string;
  /** Drawn at half strength along the clear top. */
  colorTop: string;
  colorShape: string;

  waves: number;
  /** How far down the first wave rests. */
  waveTop: number;
  waveGap: number;
  swell: number;
  /** Waves across the frame. */
  frequency: number;
  /** How much higher the waves stand at both sides than in the middle. */
  bowl: number;
  /** How much higher they stand on the right than on the left. */
  slant: number;
  /** Slant added to every other wave and taken from the rest, so they cross. */
  cross: number;
  /** How tall the round heads along each wave stand, as a cloud's do. 0 is a smooth wave. */
  puff: number;
  shade: number;
  /** How far below its crest a wave takes to reach full shade. */
  depth: number;
  softness: number;
  /** Noise bending everything drawn. */
  ruffle: number;
  /** Another arrangement of the same settings. */
  seed: number;

  shape: DitherFieldShape;
  shapeX: number;
  shapeY: number;
  shapeSize: number;
  /** Degrees. */
  shapeTurn: number;
  shapeShade: number;
  shapeSoftness: number;
  /** How much of the shape is drawn in `colorShape` rather than the colours it stands among. */
  shapeTint: number;

  /** Degrees; 0 runs left to right, 90 top to bottom. */
  colorAngle: number;
  /** Below 0 the first colours take more room, above it the last. */
  colorShift: number;
  /** How gradually one colour gives way to the next. */
  colorBlend: number;

  grid: DitherFieldGrid;
  /** In dither cells. */
  gridSize: number;
  gridStrength: number;

  /** CSS px along a cell's side. The component sizes the buffer by it; the shader never sees it. */
  ditherSize: number;
  tones: number;
  /** The strip along the top held to one flat tone, for a heading. */
  clearTop: number;
  /** How far below it the tint takes to give way, in % of the frame's height. */
  fadeTop: number;
}

export const DEFAULT_DITHER_FIELD: DitherFieldParams = {
  colors: ["#8DB8FF", "#FFB4C8"],
  colorLight: "#FFFFFF",
  colorTop: "#8ABDFF",
  colorShape: "#FFC98F",
  waves: 4,
  waveTop: 40,
  waveGap: 16,
  swell: 6,
  frequency: 1,
  bowl: 20,
  slant: 0,
  cross: 0,
  puff: 0,
  shade: 0.9,
  depth: 25,
  softness: 2,
  ruffle: 0.2,
  seed: 0,
  shape: "none",
  shapeX: 100,
  shapeY: 50,
  shapeSize: 50,
  shapeTurn: 0,
  shapeShade: 0.7,
  shapeSoftness: 0.3,
  shapeTint: 1,
  colorAngle: 0,
  colorShift: 0,
  colorBlend: 1,
  grid: "none",
  gridSize: 18,
  gridStrength: 0.5,
  ditherSize: 2,
  tones: 3,
  clearTop: 12,
  fadeTop: 45,
};

/**
 * The box holding whole cells that covers `width` by `height`, and its count of cells. A cell is a whole number of
 * device pixels, or its edges blur, and grows until no more than `maxCells` are drawn.
 */
export function ditherCells(
  width: number,
  height: number,
  ditherSize: number,
  devicePixelRatio: number,
  maxCells: number,
) {
  let device = Math.max(Math.round(ditherSize * devicePixelRatio), 1);
  for (;;) {
    const side = device / devicePixelRatio;
    const across = Math.max(Math.ceil(width / side), 1);
    const down = Math.max(Math.ceil(height / side), 1);
    if (across * down <= maxCells) {
      return { width: across * side, height: down * side, count: across * down };
    }
    device += 1;
  }
}

type Vec4 = [number, number, number, number];

const unit = (value: number) => Math.min(Math.max(value, 0), 1);
const percent = (value: number) => value / 100;
const whole = (value: number, min: number, max: number) =>
  Math.min(Math.max(Math.round(value), min), max);
const radians = (degrees: number) => (degrees * Math.PI) / 180;
const toVec4 = (color: string) => getShaderColorFromString(color) as Vec4;

export function toDitherFieldUniforms(params: DitherFieldParams) {
  const given = params.colors.slice(0, DITHER_FIELD_MAX_COLORS);
  const colors = (given.length > 0 ? given : [params.colorTop]).map(toVec4);
  const padded = [...colors];
  while (padded.length < DITHER_FIELD_MAX_COLORS) padded.push(colors[colors.length - 1]);

  return {
    u_colors: padded,
    u_colorsCount: colors.length,
    u_colorLight: toVec4(params.colorLight),
    u_colorTop: toVec4(params.colorTop),
    u_colorShape: toVec4(params.colorShape),
    u_waves: whole(params.waves, 0, DITHER_FIELD_MAX_WAVES),
    u_waveTop: percent(params.waveTop),
    u_waveGap: percent(params.waveGap),
    u_swell: percent(params.swell),
    u_frequency: params.frequency,
    u_bowl: percent(params.bowl),
    u_slant: percent(params.slant),
    u_cross: percent(params.cross),
    u_puff: percent(params.puff),
    u_shade: unit(params.shade),
    // The shader divides by both.
    u_depth: Math.max(percent(params.depth), 0.01),
    u_softness: Math.max(percent(params.softness), 0.001),
    u_ruffle: unit(params.ruffle),
    u_seed: params.seed,
    u_shape: Math.max(DITHER_FIELD_SHAPES.indexOf(params.shape), 0),
    u_shapeX: percent(params.shapeX),
    u_shapeY: percent(params.shapeY),
    u_shapeSize: Math.max(percent(params.shapeSize), 0.01),
    u_shapeTurn: radians(params.shapeTurn),
    u_shapeShade: unit(params.shapeShade),
    u_shapeSoftness: Math.max(unit(params.shapeSoftness), 0.01),
    u_shapeTint: unit(params.shapeTint),
    u_colorAngle: radians(params.colorAngle),
    u_colorShift: params.colorShift,
    u_colorBlend: Math.max(unit(params.colorBlend), 0.01),
    u_grid: Math.max(DITHER_FIELD_GRIDS.indexOf(params.grid), 0),
    u_gridSize: whole(params.gridSize, 2, 200),
    u_gridStrength: unit(params.gridStrength),
    u_tones: whole(params.tones, 2, 8),
    u_clearTop: percent(params.clearTop),
    u_fadeTop: percent(params.fadeTop),
  };
}

export type DitherFieldUniforms = ReturnType<typeof toDitherFieldUniforms>;
