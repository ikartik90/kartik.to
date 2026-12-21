import type { ShaderId } from "@/data/shader-specs";
import type { ShaderPresetSettings } from "@/domain/shader-preset";

// Called by the server half, so it must never live in a "use client" module.

export interface ReelPreset {
  id: string;
  shaderId: ShaderId;
  settings: ShaderPresetSettings;
}

/** A ceiling, not a quota. */
export const REEL_LENGTH = 3;

/** The newest few, narrowed to what a layer reads; relies on `getShaderPresets`'s newest-first order. */
export function toReelPresets(presets: readonly ReelPreset[]): ReelPreset[] {
  return presets
    .slice(0, REEL_LENGTH)
    .map(({ id, shaderId, settings }) => ({ id, shaderId, settings }));
}
