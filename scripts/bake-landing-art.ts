// Bakes the picture the homepage's first project card opens with, into `_spotwork/landing/stills/`:
// design-system-<width>.avif, the card's app as it first draws, shown until the app itself is there.
// Run against a server showing the page whenever the design system's overview changes:
//   node scripts/bake-landing-art.ts [https://localhost:3000]
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";
import sharp from "sharp";

const BASE = process.argv[2] ?? "https://localhost:3000";
const OUT = "src/app/projects/_spotwork/landing/stills";
const STILL_WIDTHS = [640, 1040, 1440, 2080];
const SHOT_SCALE = 2;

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
  // Square, as the card rounds the still's corners itself.
  await app.evaluate((node) => (node.parentElement!.style.borderRadius = "0"));
  // Cut from the page by its exact edges: a locator's own screenshot rounds them out, onto the wallpaper.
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
  await Promise.all(
    STILL_WIDTHS.map((width) =>
      sharp(shot)
        .resize(width)
        .avif({ quality: 50, effort: 9 })
        .toFile(`${OUT}/design-system-${width}.avif`),
    ),
  );
}

await mkdir(OUT, { recursive: true });
await bakeStill();
