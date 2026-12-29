// The homepage's mosaic: a tile per feature, its words from the project's own cards (copy.ts, sheet-words.ts).

export type SceneName = "components" | "timecard" | "risk" | "geofence" | "tokens" | "onboarding" | "schedule";

export interface BentoTile {
  scene: SceneName;
  /** The project it opens, a `PROJECT_CARDS` id. */
  project: string;
  sentence: string;
  /** Two columns and two rows, or two columns; otherwise one of each. */
  span?: "large" | "wide";
}

export const BENTO_TILES: BentoTile[] = [
  {
    scene: "components",
    project: "design-system",
    sentence: "Every screen built from compound components, which helped us ship 1.5× as many releases",
    span: "large",
  },
  { scene: "timecard", project: "check-ins", sentence: "Timecards track every edit and who made it" },
  { scene: "risk", project: "check-ins", sentence: "Risk signals triage likely no-shows" },
  {
    scene: "geofence",
    project: "check-ins",
    sentence: "Geofences that follow the work perimeter let workers on large sites check in",
    span: "wide",
  },
  { scene: "tokens", project: "design-system", sentence: "Colours in OKLCH match in lightness across every hue" },
  { scene: "onboarding", project: "activation-and-retention", sentence: "Sales sets up a company’s team before it signs up" },
  {
    scene: "schedule",
    project: "activation-and-retention",
    sentence: "Staffing managers extend a posted schedule with a drag",
    span: "wide",
  },
];
