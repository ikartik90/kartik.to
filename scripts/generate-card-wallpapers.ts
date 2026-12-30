// Draws the wallpapers behind the homepage's project cards with OpenAI, into `_spotwork/landing/wallpapers/`:
// <project>-<width>.avif, and tones.json, each one's average colour. Reads OPENAI_API_KEY.
//   node scripts/generate-card-wallpapers.ts <dir>
// A set: reference.png is drawn first, and each project's from it. The pictures as drawn are kept in <dir>; one already
// there is saved again, not drawn again.
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const OUT = "src/app/projects/_spotwork/landing/wallpapers";
const MODEL = "gpt-image-2.6-sunburst";
const SIZE = "3072x2048";
// Up to the widest card at two pixels to one.
const WIDTHS = [800, 1440, 2240];
// Heavier compression breaks the smooth gradients into blotches.
const AVIF = { quality: 80, chromaSubsampling: "4:4:4", effort: 6 };

const REFERENCE = [
  "A premium, minimal abstract desktop wallpaper, a crisp high-end 3D render.",
  "Very large, thin overlapping discs and concentric circular arcs, much larger than the frame, stacked like layered plates and sweeping in from the lower left corner.",
  "Perfectly smooth satin surfaces with clean, continuous gradients: no grain, no noise, no paper or fabric texture, no mottling, no clouds, no haze.",
  "Edges are razor sharp, with a hairline of light along each rim and one soft, even shadow beneath.",
  "Restrained palette: porcelain white, cool pearl grey and pale cobalt-tinted blue, with a single small area of deeper cobalt blue low in the picture. Mostly light and neutral.",
  "The top fifth is the palest and plainest, as dark text sits there. An app window will cover the middle, so the shapes sweep out to the left, right and bottom edges.",
  "Even studio light from the upper left. No text, logos, people, devices, screens or interface.",
].join(" ");

const SIBLING = [
  "Use the reference picture as the design system for a sibling wallpaper: the same very large, thin, overlapping circular plates, the same satin material, hairline lit rims, soft shadows, studio light from the upper left and the same scale of shapes, so both clearly belong to one set.",
  "More neutral than the reference: mostly porcelain white and cool pearl grey, one plate in a pale, muted cobalt tint, and one small plate in deep cobalt blue.",
  "Surfaces are flawlessly smooth, continuous gradients: no grain, noise, texture, mottling or haze. Edges razor sharp. The top fifth is plain and palest.",
  "No text, logos, devices or interface. New composition:",
].join(" ");

const COMPOSITIONS: Record<string, string> = {
  "design-system":
    "concentric plates rise from the lower left corner, the deep cobalt plate smallest, in that corner; one large pearl plate enters from the right edge.",
  "check-ins":
    "concentric plates rise from the lower right corner, the deep cobalt plate smallest, in that corner; one large pearl plate enters from the left edge.",
  "activation-and-retention":
    "wide concentric plates rise from below the bottom edge, centred, like a broad rising sun that reaches both sides, the deep cobalt plate the innermost, showing along the bottom edge.",
};

async function draw(file: string, prompt: string, reference?: string) {
  if (existsSync(file)) return;
  const form = new FormData();
  for (const [name, value] of Object.entries({ model: MODEL, size: SIZE, quality: "high", prompt })) form.set(name, value);
  if (reference) form.set("image[]", new Blob([await readFile(reference)], { type: "image/png" }), "reference.png");
  const response = await fetch(`https://api.openai.com/v1/images/${reference ? "edits" : "generations"}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      ...(!reference && { "Content-Type": "application/json" }),
    },
    body: reference ? form : JSON.stringify(Object.fromEntries(form)),
  });
  if (!response.ok) throw new Error(`${file}: ${response.status} ${await response.text()}`);
  const { data } = await response.json();
  await writeFile(file, Buffer.from(data[0].b64_json, "base64"));
}

/** The mean of the `2 * radius + 1` square round each pixel, along rows then columns. */
function boxMean(from: Float32Array, width: number, height: number, radius: number) {
  const pass = (src: Float32Array, length: number, lines: number, step: number, lineStep: number) => {
    const out = new Float32Array(src.length);
    for (let line = 0; line < lines; line++) {
      const at = (i: number) => line * lineStep + i * step;
      let sum = 0;
      for (let i = 0; i < Math.min(radius, length); i++) sum += src[at(i)];
      for (let i = 0; i < length; i++) {
        if (i + radius < length) sum += src[at(i + radius)];
        if (i - radius - 1 >= 0) sum -= src[at(i - radius - 1)];
        out[at(i)] = sum / (Math.min(i + radius, length - 1) - Math.max(i - radius, 0) + 1);
      }
    }
    return out;
  };
  return pass(pass(from, width, height, 1, width), height, width, width, 1);
}

/** Evens out the model's faint mottling and leaves the edges: a guided filter, each channel its own guide. */
async function smooth(file: string) {
  const RADIUS = 40;
  // The variance, in 8-bit levels squared, under which a patch is a surface and not an edge.
  const SURFACE = 40;
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const out = Buffer.alloc(data.length);
  for (let channel = 0; channel < 3; channel++) {
    const level = Float32Array.from({ length: width * height }, (_, i) => data[i * 3 + channel]);
    const mean = boxMean(level, width, height, RADIUS);
    const square = boxMean(level.map((v) => v * v), width, height, RADIUS);
    const keep = square.map((v, i) => Math.max(0, v - mean[i] ** 2) / (Math.max(0, v - mean[i] ** 2) + SURFACE));
    const a = boxMean(keep, width, height, RADIUS);
    const b = boxMean(mean.map((v, i) => v * (1 - keep[i])), width, height, RADIUS);
    // Dithered, or the evened gradients would step.
    for (let i = 0; i < level.length; i++)
      out[i * 3 + channel] = Math.min(255, Math.max(0, Math.round(a[i] * level[i] + b[i] + Math.random() - 0.5)));
  }
  return sharp(out, { raw: { width, height, channels: 3 } }).png().toBuffer();
}

const dir = process.argv[2];
if (!dir) throw new Error("Say where the drawn pictures are kept");
await mkdir(dir, { recursive: true });
await mkdir(OUT, { recursive: true });
await draw(`${dir}/reference.png`, REFERENCE);
const tones = await Promise.all(
  Object.entries(COMPOSITIONS).map(async ([project, composition]) => {
    const file = `${dir}/${project}.png`;
    await draw(file, `${SIBLING} ${composition}`, `${dir}/reference.png`);
    const picture = await smooth(file);
    for (const width of WIDTHS) await sharp(picture).resize(width).avif(AVIF).toFile(`${OUT}/${project}-${width}.avif`);
    const [r, g, b] = await sharp(picture).resize(1, 1).raw().toBuffer();
    return [project, `rgb(${r} ${g} ${b})`];
  }),
);
await writeFile(`${OUT}/tones.json`, `${JSON.stringify(Object.fromEntries(tones), null, 2)}\n`);
