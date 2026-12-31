import { describe, expect, it } from "vitest";
import { isBuiltInPreset } from "@/domain/shader-preset";
import { SHADER_SPECS } from "../shader-specs";
import { DITHER_FIELD_LOOKS, DITHER_FIELD_PRESETS } from "../dither-field-looks";

describe("the Dither Field wallpapers", () => {
  it("each have an id and a name of their own", () => {
    expect(new Set(DITHER_FIELD_LOOKS.map((look) => look.id)).size).toBe(DITHER_FIELD_LOOKS.length);
    expect(new Set(DITHER_FIELD_LOOKS.map((look) => look.name)).size).toBe(DITHER_FIELD_LOOKS.length);
  });

  it("set only parameters the sidebar can show", () => {
    const keys = SHADER_SPECS.ditherField.controls.map((control) => control.key);
    for (const look of DITHER_FIELD_LOOKS) {
      expect(Object.keys(look.params).filter((key) => !keys.includes(key)), look.id).toEqual([]);
    }
  });

  it("are presets no saved one can be mistaken for", () => {
    expect(DITHER_FIELD_PRESETS).toHaveLength(DITHER_FIELD_LOOKS.length);
    expect(DITHER_FIELD_PRESETS.every((preset) => isBuiltInPreset(preset.id))).toBe(true);
    expect(isBuiltInPreset("cmb3x0k2v0000abcd")).toBe(false);
    expect(isBuiltInPreset(null)).toBe(false);
  });
});
