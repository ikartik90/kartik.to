import { css } from "../../../../../styled-system/css";
import type { Box } from "./camera";
import type { Scene } from "./live-demo";

// The homepage's mosaic: a tile per key feature, each showing one piece of the prototype and little else.

export interface BentoTile {
  id: string;
  /** The project it opens, a `PROJECT_CARDS` id. */
  project: string;
  title: string;
  /** What it plays: a scene of the project's own demo, or a part of the prototype drawn on its own (live-app.ts). */
  plays: Scene | "ComponentsMontage" | "RiskScene";
}

/** A square round the piece's middle, `side` across. */
const squareOn = (side: number) => (piece: Box): Box => ({
  x: piece.x + piece.width / 2 - side / 2,
  y: piece.y + piece.height / 2 - side / 2,
  width: side,
  height: side,
});

// A map's ground greyed and faded until what's drawn on it is all that stands out.
const paleMap = css.raw({
  "& [data-map] > img, & [data-map] > div:has(> .gm-style)": { filter: "grayscale(1) contrast(0.22) brightness(1.5)" },
});
// The whole tile is the map, its toolbar left out.
const fenceStyle = css(paleMap, {
  "& [data-map][data-size=wide]": { height: "36.5rem", borderRadius: 0, boxShadow: "none", _after: { display: "none" } },
  "& [data-map][data-size=wide] > img": { inset: "0!", width: "100%!", height: "100%!", objectFit: "cover" },
  "& [data-map] > div:has([aria-label=Delete])": { visibility: "hidden" },
});
// The map over its timeline, without the dialog's heading.
const locationStyle = css(paleMap, { "& [role=dialog] div:has(> div > [aria-label=Close])": { display: "none" } });
// The company's own fields, without its owner's or the buttons.
const companyStyle = css({
  "& [role=dialog][data-solo]": { height: "auto", paddingBlockEnd: "var(--sw-padding-xl)" },
  "& [role=dialog] div:has(> h3), & [role=dialog] div:has(> div > h3) ~ *": { display: "none" },
  "& [role=dialog] div:has(> div > h3) > :first-child": { boxShadow: "none", borderBlockEnd: "none" },
});
// The middle month alone, cut from the strip as a card of its own. Its posted days are grey, so the drag's stand out.
const monthStyle = css({
  "& [data-solo]": {
    "--sw-surface-success": "var(--sw-surface-disabled)",
    "--sw-glyph-success": "var(--sw-glyph-default)",
    "--sw-surface-alert": "transparent",
    "--sw-glyph-alert": "var(--sw-glyph-placeholder)",
    backgroundColor: "var(--sw-surface-default)",
    clipPath: "inset(0 calc(50% - 10.75rem) round 0.75rem)",
  },
});

export const BENTO_TILES: BentoTile[] = [
  { id: "components", project: "design-system", title: "One set of components behind every screen", plays: "ComponentsMontage" },
  {
    id: "geofence",
    project: "check-ins",
    title: "Geofences that follow the work site",
    plays: {
      version: "company",
      name: "geofence-map",
      shown: "[data-map][data-size=wide]",
      className: fenceStyle,
      frame: (map) => squareOn(Math.min(map.width, map.height))(map),
    },
  },
  {
    id: "timeline",
    project: "check-ins",
    title: "A timeline of where each worker was",
    plays: {
      version: "admin",
      shown: "[role=dialog][aria-label^='View location']",
      className: locationStyle,
      frame: (dialog) => squareOn(dialog.width * 1.25)(dialog),
      rolls: true,
    },
  },
  { id: "risk", project: "check-ins", title: "Risk signals for likely no-shows", plays: "RiskScene" },
  {
    id: "company",
    project: "activation-and-retention",
    title: "New companies set up before they sign up",
    plays: {
      version: "activation",
      name: "new-company",
      shown: "[role=dialog][aria-label='New company']",
      className: companyStyle,
      frame: (dialog) => squareOn(dialog.width * 1.35)(dialog),
    },
  },
  {
    id: "schedule",
    project: "activation-and-retention",
    title: "Posted schedules extended with a drag",
    plays: {
      version: "final",
      name: "schedule",
      shown: "[role=dialog][aria-label='Edit schedule'] :has(> * > [data-toggle])",
      className: monthStyle,
      frame: squareOn(580),
    },
  },
];
