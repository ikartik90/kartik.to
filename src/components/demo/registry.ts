import type { ComponentType } from "react";
import {
  demoCatalog,
  type DemoDetails,
  type DemoId,
} from "@/components/demo/catalog";
import type { DemoFrameAspectRatio } from "@/components/demo-frame";
import {
  nextPendingKey,
  type PendingComponentInsert,
} from "@/utils/grid-draft";

// The demos with their code, for the client. A server module reads `catalog.ts` instead.

/** What a demo is told about the showing it is in. */
export interface DemoProps {
  /** The frame's shape; a publication may override the entry's `aspectRatio`. */
  aspect?: DemoFrameAspectRatio;
}

export interface DemoComponentEntry extends DemoDetails {
  /** Lazily imports the demo's chunk; absent for a `card` entry. */
  load?: () => Promise<ComponentType<DemoProps>>;
}

const loaders: Record<Exclude<DemoId, "link-card">, NonNullable<DemoComponentEntry["load"]>> = {
  "shift-scheduling-v0": async () =>
    (await import("./shift-scheduling-v0")).ShiftSchedulingV0,
  "shift-scheduling-v1": async () =>
    (await import("./shift-scheduling-v1")).ShiftSchedulingV1,
  "shift-scheduling-v2": async () =>
    (await import("./shift-scheduling-v2")).ShiftSchedulingV2,
  "scheduling-layout-redesign": async () =>
    (await import("./scheduling-layout-redesign")).SchedulingLayoutRedesign,
  "position-fields-consolidation": async () =>
    (await import("./position-fields-consolidation"))
      .PositionFieldsConsolidation,
  // These two fetch under the frame's preloader; published cards render on the server (`server-demos.tsx`).
  "shader-preset-reel": async () =>
    (await import("./shader-preset-reel-demo")).prepareShaderPresetReel(),
  "weather-widget": async () =>
    (await import("./weather-widget-demo")).prepareWeatherWidget(),
  "calchemy-demo": async () => {
    const mod = await import("./calchemy-demo");
    await mod.prepareCalchemyDemo();
    return mod.CalchemyDemo;
  },
};

export const demoComponents: DemoComponentEntry[] = demoCatalog.map((demo) =>
  demo.id === "link-card" ? demo : { ...demo, load: loaders[demo.id] },
);

export function getDemoComponent(
  componentId: string,
): DemoComponentEntry | undefined {
  return demoComponents.find((entry) => entry.id === componentId);
}

/** A drafted card for this demo, with the entry's defaults copied onto it. */
export function pendingInsertFor(
  componentId: string,
  index: number | null,
): PendingComponentInsert {
  const entry = getDemoComponent(componentId);
  return {
    key: nextPendingKey(),
    componentId,
    index,
    logger: Boolean(entry?.logger),
  };
}
