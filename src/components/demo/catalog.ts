import { filenameToLabel } from "@/utils/filename-to-label";
import type { DemoFrameAspectRatio } from "@/utils/demo-frame-sizing";
import type { DemoLoggerConfig } from "@/components/demo-logger";
import type { DemoAsset } from "@/utils/demo-assets";

// What each demo is, without its code. The server reads this one: from there, `registry.ts`'s imports would put every
// demo's code in the page's first load.

export interface DemoLink {
  href: string;
  /** The link's only accessible name (the card has no text), so it names the destination. */
  label: string;
}

export interface DemoDetails {
  id: string;
  label: string;
  aspectRatio?: DemoFrameAspectRatio;
  /** `"none"` drops the frame's outline, for a demo that should read as part of the page. */
  chrome?: "none";
  /** Lays itself out against the frame instead of being measured and centred in it. */
  fill?: boolean;
  logger?: boolean | DemoLoggerConfig;
  /** Demo-specific assets, on top of the shared common/logger asset sets. */
  assets?: DemoAsset[];
  /** Only for a demo that pictures another page: a linked card is view-only. */
  link?: DemoLink;
  /** Draws itself bare, outside a demo frame, from its publication's `props`. */
  card?: true;
}

/** One entry per demo; shared modules such as `shift-form-shell` stay out. */
const catalog = {
  "shift-scheduling-v0": { aspectRatio: "3/2" },
  "shift-scheduling-v1": { aspectRatio: "3/2" },
  "shift-scheduling-v2": { aspectRatio: "3/2" },
  "scheduling-layout-redesign": { aspectRatio: "2/1" },
  "position-fields-consolidation": { aspectRatio: "3/2" },
  "shader-preset-reel": {
    aspectRatio: "1/1",
    link: { href: "/playground/shader", label: "Shader playground" },
  },
  "weather-widget": { aspectRatio: "1/1", chrome: "none" },
  // Not a demo: a configurable card, listed here because the insert dialog lists these.
  "link-card": { card: true, aspectRatio: "16/9" },
  "calchemy-demo": {
    fill: true,
    logger: {
      emptyHint:
        "Enter a text expression in the date picker input to see output logs",
    },
  },
} satisfies Record<string, Omit<DemoDetails, "id" | "label">>;

export type DemoId = keyof typeof catalog;

export const demoCatalog: (DemoDetails & { id: DemoId })[] = Object.entries(catalog)
  .map(([id, details]) => ({ id: id as DemoId, label: filenameToLabel(id), ...details }))
  .sort((a, b) => a.label.localeCompare(b.label));

export function getDemoDetails(componentId: string): DemoDetails | undefined {
  return demoCatalog.find((demo) => demo.id === componentId);
}
