import type { DitherFieldParams } from "@/components/shaders/dither-field-uniforms";
import {
  builtInPresetId,
  ShaderPresetContentSchema,
  type ShaderPreset,
  type ShaderPresetContent,
} from "@/domain/shader-preset";

type LookParams = Omit<DitherFieldParams, "colors" | "colorLight" | "colorTop" | "colorShape">;

/** Kept in code, not saved: a wallpaper drawn by the Dither Field shader. */
export interface DitherFieldLook {
  id: string;
  name: string;
  colors: string[];
  extraColors?: Partial<Pick<DitherFieldParams, "colorLight" | "colorTop" | "colorShape">>;
  params: Partial<LookParams>;
}

const BLUE = "#8DB8FF";
const PERIWINKLE = "#AAB2FF";
const LILAC = "#CDB6FB";
const PINK = "#FFB4C8";
const CORAL = "#FFB59E";
const PEACH = "#FFC09A";
const GOLD = "#FFD587";
const MINT = "#97E3C4";
const GREEN = "#B2E287";
const AQUA = "#86DDF2";

export const DITHER_FIELD_LOOKS: DitherFieldLook[] = [
  {
    id: "cloud-drift",
    name: "Cloud drift",
    colors: [BLUE, BLUE, BLUE, PINK],
    params: { waves: 4, waveTop: 54, waveGap: 11, swell: 5, frequency: 1, puff: 19, bowl: 22, slant: -4, depth: 26, softness: 0.6, shade: 1, ruffle: 0.2, seed: 9, colorAngle: -30, colorShift: 0.2, fadeTop: 40 },
  },
  {
    id: "aurora",
    name: "Aurora",
    colors: [MINT, BLUE, BLUE, BLUE, LILAC],
    params: { waves: 4, waveTop: 64, waveGap: 7, swell: 5, frequency: 0.8, bowl: 24, depth: 16, shade: 1, softness: 0.8, shape: "veil", shapeSize: 60, shapeY: 45, shapeShade: 0.6, shapeSoftness: 0.5, shapeTint: 0, ruffle: 0.8, colorAngle: 22, colorShift: -0.12, seed: 7, fadeTop: 26 },
  },
  {
    id: "slow-curl",
    name: "Slow curl",
    colors: [CORAL, PERIWINKLE, PERIWINKLE, PERIWINKLE],
    params: { waves: 3, waveTop: 74, waveGap: 6, swell: 5, frequency: 0.6, bowl: 14, slant: 16, depth: 16, shade: 1, softness: 0.8, shape: "curl", shapeX: 77, shapeY: 54, shapeSize: 31, shapeTurn: -10, shapeShade: 0.8, shapeSoftness: 0.4, shapeTint: 0, ruffle: 0.3, colorAngle: -25, colorShift: 0.2, seed: 5, fadeTop: 30 },
  },
  {
    id: "sun-haze",
    name: "Sun haze",
    colors: [BLUE], extraColors: { colorShape: "#FFC98F" },
    params: { waves: 4, waveTop: 63, waveGap: 7, swell: 5, frequency: 0.8, bowl: 15, slant: -10, cross: -12, depth: 16, shade: 1, softness: 0.8, shape: "sun", shapeX: 97, shapeY: 67, shapeSize: 28, shapeShade: 0.9, shapeSoftness: 0.1, seed: 4, fadeTop: 38 },
  },
  {
    id: "leaf-shade",
    name: "Leaf shade",
    colors: [BLUE, BLUE, BLUE, GREEN],
    params: { waves: 1, waveTop: 104, swell: 3, slant: 60, bowl: 0, depth: 14, shade: 1, softness: 6, frequency: 0.8, shape: "leaves", shapeX: 108, shapeY: 16, shapeSize: 58, shapeTurn: 36, shapeShade: 1, shapeSoftness: 0.55, shapeTint: 0, ruffle: 0.7, colorAngle: 45, colorShift: -0.05, fadeTop: 30, seed: 2 },
  },
  {
    id: "gridlight-lines",
    name: "Gridlight, dotted lines",
    colors: [BLUE, PERIWINKLE, PERIWINKLE, CORAL, CORAL],
    params: { waves: 4, waveTop: 58, waveGap: 9, swell: 4, frequency: 0.6, bowl: 14, slant: 0, cross: -34, depth: 32, shade: 0.8, softness: 1.5, seed: 4, colorAngle: 28, colorShift: -0.05, fadeTop: 40, grid: "lines", gridSize: 18, gridStrength: 0.8 },
  },
  {
    id: "gridlight-panes",
    name: "Gridlight, panes",
    colors: [BLUE, PERIWINKLE, PERIWINKLE, CORAL, CORAL],
    params: { waves: 4, waveTop: 58, waveGap: 9, swell: 4, frequency: 0.6, bowl: 14, slant: 0, cross: -34, depth: 32, shade: 0.8, softness: 1.5, seed: 4, colorAngle: 28, colorShift: -0.05, fadeTop: 40, grid: "panes", gridSize: 24, gridStrength: 0.9 },
  },
  {
    id: "still-water",
    name: "Still water",
    colors: [AQUA, BLUE, BLUE],
    params: { waves: 2, waveTop: 84, waveGap: 9, swell: 3, frequency: 0.7, bowl: 6, slant: 6, depth: 18, shade: 1, softness: 0.8, shape: "rings", shapeX: 100, shapeY: 62, shapeSize: 52, shapeShade: 0.6, shapeSoftness: 0.7, shapeTint: 0, ruffle: 0.25, seed: 3, colorAngle: 20, fadeTop: 34 },
  },
  {
    id: "peach-clouds",
    name: "Peach clouds",
    colors: [PEACH, PINK, LILAC, PERIWINKLE],
    params: { waves: 5, waveTop: 58, waveGap: 9, swell: 4, frequency: 0.7, puff: 20, bowl: 24, slant: 10, depth: 24, shade: 0.9, softness: 0.6, ruffle: 0.2, seed: 12, colorAngle: 15, fadeTop: 40 },
  },
  {
    id: "morning-meadow",
    name: "Morning meadow",
    colors: [GREEN, MINT, BLUE], extraColors: { colorShape: GOLD },
    params: { waves: 5, waveTop: 62, waveGap: 8, swell: 4, frequency: 0.7, bowl: 6, slant: -10, cross: -10, depth: 16, shade: 1, softness: 0.8, shape: "sun", shapeX: 10, shapeY: 58, shapeSize: 20, shapeShade: 0.8, shapeSoftness: 0.15, ruffle: 0.2, seed: 6, fadeTop: 36 },
  },
  {
    id: "blossom-shade",
    name: "Blossom shade",
    colors: [LILAC, PINK, PINK, PEACH],
    params: { waves: 1, waveTop: 98, swell: 3, slant: 0, bowl: 12, depth: 18, shade: 1, softness: 6, frequency: 0.8, shape: "leaves", shapeX: 102, shapeY: 20, shapeSize: 56, shapeTurn: 48, shapeShade: 0.9, shapeSoftness: 0.5, shapeTint: 0, ruffle: 0.6, seed: 5, colorAngle: 60, fadeTop: 30 },
  },
  {
    id: "fine-ripples",
    name: "Fine ripples",
    colors: [MINT, AQUA, BLUE, PERIWINKLE],
    params: { waves: 10, waveTop: 48, waveGap: 5.5, swell: 2.5, frequency: 1.2, bowl: 10, slant: 10, cross: 4, depth: 9, shade: 0.9, softness: 0.6, ruffle: 0.3, seed: 2, colorAngle: 10, fadeTop: 40 },
  },
  {
    id: "big-sun",
    name: "Big sun",
    colors: [PINK, LILAC, LILAC, BLUE], extraColors: { colorShape: "#FFC2B0" },
    params: { waves: 3, waveTop: 84, waveGap: 6, swell: 3, frequency: 0.7, bowl: 6, cross: 10, depth: 14, shade: 1, softness: 0.8, shape: "sun", shapeX: 14, shapeY: 88, shapeSize: 58, shapeShade: 0.75, shapeSoftness: 0.12, ruffle: 0.1, seed: 5, fadeTop: 28 },
  },
  {
    id: "mint-surf",
    name: "Mint surf",
    colors: [BLUE, AQUA, MINT, MINT],
    params: { waves: 3, waveTop: 76, waveGap: 6, swell: 5, frequency: 0.6, bowl: 14, slant: -16, depth: 16, shade: 1, softness: 0.8, shape: "curl", shapeX: 23, shapeY: 52, shapeSize: 34, shapeTurn: -145, shapeShade: 0.8, shapeSoftness: 0.4, shapeTint: 0, ruffle: 0.3, seed: 8, colorAngle: 160, fadeTop: 30 },
  },
  {
    id: "pool-tiles",
    name: "Pool tiles",
    colors: [AQUA, BLUE, MINT],
    params: { waves: 6, waveTop: 48, waveGap: 9, swell: 6, frequency: 1.1, bowl: 12, depth: 18, shade: 0.9, softness: 2, ruffle: 0.6, seed: 9, grid: "panes", gridSize: 16, gridStrength: 1, colorAngle: 20, fadeTop: 40 },
  },
  {
    id: "points-of-light",
    name: "Points of light",
    colors: [BLUE, PERIWINKLE, LILAC, PINK],
    params: { waves: 3, waveTop: 50, waveGap: 16, swell: 8, frequency: 0.6, bowl: 18, depth: 26, shade: 1, softness: 1, ruffle: 0.2, seed: 11, grid: "points", gridSize: 12, gridStrength: 0.5, colorAngle: 25, fadeTop: 40 },
  },
  {
    id: "hillside",
    name: "Hillside",
    colors: [BLUE, AQUA, MINT, GREEN],
    params: { waves: 5, waveTop: 62, waveGap: 11, swell: 4, frequency: 0.6, bowl: 6, slant: 44, depth: 20, shade: 1, softness: 0.8, ruffle: 0.2, seed: 3, colorAngle: 30, fadeTop: 34 },
  },
  {
    id: "apricot-folds",
    name: "Apricot folds",
    colors: [GOLD, PEACH, PINK, LILAC],
    params: { waves: 6, waveTop: 54, waveGap: 8, swell: 6, frequency: 0.5, bowl: 16, cross: 24, depth: 22, shade: 0.9, softness: 0.7, ruffle: 0.4, seed: 14, colorAngle: 10, fadeTop: 40 },
  },
];

const ADDED = new Date("2026-12-31T00:00:00Z");

/** The looks as the playground's presets. */
export const DITHER_FIELD_PRESETS: (ShaderPreset & ShaderPresetContent)[] = DITHER_FIELD_LOOKS.map(
  ({ id, name, colors, extraColors = {}, params }) => ({
    id: builtInPresetId(id),
    title: name,
    publishedAt: ADDED,
    createdAt: ADDED,
    updatedAt: ADDED,
    ...ShaderPresetContentSchema.parse({
      shaderId: "ditherField",
      settings: { params: { speed: 0.6, ...params }, colors, extraColors },
    }),
  }),
);
