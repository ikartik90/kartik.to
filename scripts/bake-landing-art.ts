// Bakes the pictures the homepage's project cards open with, into `_spotwork/landing/stills/`:
// - backlight.webp, the light behind each card's monitor (backlight.tsx);
// - design-system-<width>.avif, the first card's app as it first draws, shown until the app itself is there.
// Run against a server showing the page whenever the design system's overview, or the light, changes:
//   node scripts/bake-landing-art.ts [https://localhost:3000]
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { PALETTE } from "../src/app/projects/_spotwork/ds-tokens.ts";

const BASE = process.argv[2] ?? "https://localhost:3000";
const OUT = "src/app/projects/_spotwork/landing/stills";
const STILL_WIDTHS = [640, 1040, 1440, 2080];
const SHOT_SCALE = 2.25;

type Vec3 = [number, number, number];
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

// The light, in the monitor's 1536 × 1099 frame (monitor.tsx), fitted to the lightness of the wall in a photo of a
// monitor lit from below: rising from under the frame onto the card, whose own colour shows through where it fades.
// Blue Ribbon 600 as it fades in, then 500, 300 and 200 as it brightens towards the bottom. It fades in lower than the
// photo's, so the card keeps its colour at the top.
const FRAME = { width: 1536, height: 1099 };
// Its strength at the frame's bottom centre (0 none to 4 at the last stop), how far it rises and how wide it spreads.
const LAMP = { strength: 3.25, rise: 900, spread: 1500 };
// How much light the card starts to take it at, and how much covers the card.
const FADE = { from: 1, to: 2.6 };
// It has no detail to lose, so it is drawn small and scaled up.
const LIGHT_WIDTH = 384;

const ramp = Object.fromEntries(
  PALETTE.find(({ name }) => name === "Blue Ribbon")!.steps,
);
const STOPS = ["600", "500", "300", "200"].map((step): Vec3 => {
  const [l, c, h] = ramp[step].match(/[\d.]+/g)!.map(Number);
  const hue = (h * Math.PI) / 180;
  return [l / 100, c * Math.cos(hue), c * Math.sin(hue)];
});

/** The OKLab colour along a curve through the stops, 0 at the first to 3 at the last. */
function stopsAt(u: number): Vec3 {
  const i = Math.min(Math.floor(u), 2);
  const t = u - i;
  const [p0, p1, p2, p3] = [i - 1, i, i + 1, i + 2].map(
    (n) => STOPS[clamp(n, 0, 3)],
  );
  return [0, 1, 2].map(
    (k) =>
      0.5 *
      (2 * p1[k] +
        (p2[k] - p0[k]) * t +
        (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
        (3 * (p1[k] - p2[k]) + p3[k] - p0[k]) * t * t * t),
  ) as Vec3;
}

function toSrgb([lightness, a, b]: Vec3): Vec3 {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((v) => {
    const c = clamp(v, 0, 1);
    return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055;
  }) as Vec3;
}

async function bakeLight() {
  const width = LIGHT_WIDTH;
  const height = Math.round((width * FRAME.height) / FRAME.width);
  const pixels = Buffer.alloc(width * height * 4);
  for (let row = 0; row < height; row++)
    for (let column = 0; column < width; column++) {
      const x = ((column + 0.5) / width - 0.5) * FRAME.width;
      const y = ((row + 0.5) / height) * FRAME.height;
      const lamp =
        LAMP.strength *
        Math.exp((y - FRAME.height) / LAMP.rise) *
        Math.exp((-x * x) / (2 * LAMP.spread ** 2));
      // Every step eased, as a crease where the light turns from covering the card to brightening reads as a stripe.
      const light = lamp < 3 ? lamp : 4 - Math.exp(3 - lamp);
      const shown = clamp((light - FADE.from) / (FADE.to - FADE.from), 0, 1);
      const color = toSrgb(
        stopsAt(Math.min(Math.log(1 + Math.exp(3 * (light - 1))) / 3, 3)),
      );
      const alpha = shown * shown * (3 - 2 * shown);
      pixels.set(
        [...color, alpha].map((v) => Math.round(v * 255)),
        (row * width + column) * 4,
      );
    }
  await sharp(pixels, { raw: { width, height, channels: 4 } })
    .webp({ lossless: true, effort: 6 })
    .toFile(`${OUT}/backlight.webp`);
}

async function bakeStill() {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 1500 },
    // Past the widest still, so each is scaled down.
    deviceScaleFactor: SHOT_SCALE,
    colorScheme: "light",
    // The app as it first draws, its montage unmoved.
    reducedMotion: "reduce",
  });
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  const app = page.locator('[data-sheet-card="design-system"] [inert]').first();
  await app.locator("> *").first().waitFor();
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
  // Until the still, or the veil, over it has faded.
  await page.waitForTimeout(3000);
  // Cut from the page by its exact edges: a locator's own screenshot rounds them out, onto the monitor's bezel.
  const box = (await app.boundingBox())!;
  const [left, top] = [box.x, box.y].map((edge) =>
    Math.ceil(edge * SHOT_SCALE),
  );
  const [right, bottom] = [box.x + box.width, box.y + box.height].map((edge) =>
    Math.floor(edge * SHOT_SCALE),
  );
  const shot = await sharp(await page.screenshot())
    .extract({ left, top, width: right - left, height: bottom - top })
    .toBuffer();
  await browser.close();
  for (const width of STILL_WIDTHS)
    await sharp(shot)
      .resize(width)
      .avif({ quality: 50, effort: 9 })
      .toFile(`${OUT}/design-system-${width}.avif`);
}

await mkdir(OUT, { recursive: true });
await bakeLight();
await bakeStill();
