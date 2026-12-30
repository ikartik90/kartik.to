// Draws the wallpapers behind the homepage's project cards with OpenAI, into `_spotwork/landing/wallpapers/`:
// <project>-<width>.avif, and tones.json, each one's average colour. Reads OPENAI_API_KEY.
//   node scripts/generate-card-wallpapers.ts [project ...]
// With --from=<dir>, sizes the pictures already there (<project>.png) and asks OpenAI for nothing.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const OUT = "src/app/projects/_spotwork/landing/wallpapers";
const MODEL = "gpt-image-2.5-sunburst";
const WIDTHS = [800, 1440, 2080];

const STYLE = [
  "An elegant, minimal desktop wallpaper, like the ones that ship with a premium operating system.",
  "Soft daylight, matte surfaces, fine film grain, very low contrast, large calm shapes and a lot of empty space.",
  "The top quarter is the palest, most even part of the picture, almost plain, as dark text sits on it.",
  "The middle will be covered by an app window, so the interest is in the edges and the bottom.",
  "Muted, neutral, desaturated colour. No text, no letters, no logos, no people, no devices, no screens, no user interface.",
].join(" ");

const SCENES: Record<string, string> = {
  "design-system":
    "Large sheets of thick matte paper, gently curved and overlapping in wide arcs, in warm white and pale cool grey, with one sheet in a hushed dusty blue low in the picture.",
  "check-ins":
    "Soft layered hills receding into morning mist, seen from high up, simplified to smooth contours like a relief map, in pale grey, fog white and slate blue.",
  "activation-and-retention":
    "Gentle dunes of fine sand under a pale open sky at early morning, smooth long ridges, in ivory, warm stone and a trace of soft apricot, with cool blue-grey shade.",
};

async function draw(project: string) {
  const response = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: MODEL, prompt: `${SCENES[project]} ${STYLE}`, size: "1536x1024", quality: "high" }),
  });
  if (!response.ok) throw new Error(`${project}: ${response.status} ${await response.text()}`);
  const { data } = await response.json();
  return Buffer.from(data[0].b64_json, "base64");
}

const from = process.argv.find((arg) => arg.startsWith("--from="))?.slice("--from=".length);
const named = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
await mkdir(OUT, { recursive: true });
const tones: Record<string, string> = JSON.parse(await readFile(`${OUT}/tones.json`, "utf8").catch(() => "{}"));
for (const project of named.length ? named : Object.keys(SCENES)) {
  const picture = from ? await readFile(`${from}/${project}.png`) : await draw(project);
  await Promise.all(
    WIDTHS.map((width) =>
      sharp(picture).resize(width).avif({ quality: 50, effort: 9 }).toFile(`${OUT}/${project}-${width}.avif`),
    ),
  );
  const [r, g, b] = await sharp(picture).resize(1, 1).removeAlpha().raw().toBuffer();
  tones[project] = `rgb(${r} ${g} ${b})`;
  console.log(project, tones[project]);
}
await writeFile(`${OUT}/tones.json`, `${JSON.stringify(tones, null, 2)}\n`);
