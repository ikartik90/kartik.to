import type { Scene } from "./live-demo";

// The homepage's mosaic: a tile per key feature, its words from the project's own cards (copy.ts, sheet-words.ts).

export interface BentoTile {
  id: string;
  /** The project it opens, a `PROJECT_CARDS` id. */
  project: string;
  sentence: string;
  /** Two columns and two rows, or the end of the mosaic, which fills its row. */
  span?: "large" | "last";
  /** What it plays: a scene of the project's own demo, or a part of the prototype drawn on its own (live-app.ts). */
  plays: Scene | "ComponentsMontage" | "RiskScene";
}

const dialog = (label: string) => `[role=dialog][aria-label^="${label}"]`;

export const BENTO_TILES: BentoTile[] = [
  {
    id: "components",
    project: "design-system",
    sentence: "Every screen built from compound components, which helped us ship 1.5× as many releases",
    span: "large",
    plays: "ComponentsMontage",
  },
  {
    id: "geofence",
    project: "check-ins",
    sentence: "Geofences that follow the work perimeter let workers on large sites check in",
    plays: { version: "company", name: "geofence", shown: "[data-map][data-size=wide]" },
  },
  {
    id: "timeline",
    project: "check-ins",
    sentence: "Location history confirms who was on site, and when they left",
    plays: { version: "admin", shown: dialog("View location"), margin: 16, rolls: true },
  },
  { id: "risk", project: "check-ins", sentence: "Risk signals triage likely no-shows", plays: "RiskScene" },
  {
    id: "company",
    project: "activation-and-retention",
    sentence: "Sales sets up a new company before it signs up",
    plays: { version: "activation", shown: dialog("Company settings"), frame: { x: 320, y: 120, width: 800, height: 720 } },
  },
  {
    id: "schedule",
    project: "activation-and-retention",
    sentence: "Staffing managers extend a posted schedule with a drag",
    span: "last",
    plays: { version: "final", name: "schedule", shown: dialog("Edit schedule"), frame: { x: 340, y: 60, width: 760, height: 560 } },
  },
];
