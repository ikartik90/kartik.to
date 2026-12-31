import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { ditherFieldFragmentShader } from "../dither-field-shader";
import {
  DEFAULT_DITHER_FIELD,
  DITHER_FIELD_MAX_COLORS,
  toDitherFieldUniforms,
} from "../dither-field-uniforms";

/** Each uniform's effective float precision: its own qualifier, else the shader's default. */
function precisions(source: string): Map<string, string> {
  const fallback = /precision\s+(lowp|mediump|highp)\s+float/.exec(source)?.[1] ?? "highp";
  return new Map(
    [...source.matchAll(/uniform\s+(?:(lowp|mediump|highp)\s+)?\w+\s+(u_\w+)/g)].map(
      ([, qualifier, name]) => [name, qualifier ?? fallback],
    ),
  );
}

describe("ditherFieldFragmentShader", () => {
  it("is a complete program, not a truncated template literal", () => {
    expect(ditherFieldFragmentShader.startsWith("#version 300 es")).toBe(true);
    expect(ditherFieldFragmentShader).toContain("void main()");
    expect(ditherFieldFragmentShader).toContain("fragColor =");
    expect(ditherFieldFragmentShader.trimEnd().endsWith("}")).toBe(true);
  });

  it("declares every uniform the conversion sends it", () => {
    const uniforms = toDitherFieldUniforms(DEFAULT_DITHER_FIELD);

    for (const name of Object.keys(uniforms)) {
      if (name === "u_colors") {
        expect(ditherFieldFragmentShader).toContain(
          `uniform vec4 u_colors[${DITHER_FIELD_MAX_COLORS}]`,
        );
        continue;
      }
      expect(
        new RegExp(`uniform\\s+\\w+\\s+${name}\\s*;`).test(ditherFieldFragmentShader),
        name,
      ).toBe(true);
    }
  });

  it("declares each uniform it shares with Paper's vertex shader at the same precision", () => {
    // Not in the package's exports, so read from its folder; a mismatch fails to link.
    const dist = dirname(createRequire(import.meta.url).resolve("@paper-design/shaders"));
    const vertex = readFileSync(join(dist, "vertex-shader.js"), "utf8");
    const vertexUniforms = precisions(vertex);
    const fragmentUniforms = precisions(ditherFieldFragmentShader);

    const shared = [...fragmentUniforms.keys()].filter((name) => vertexUniforms.has(name));
    expect(shared).toContain("u_resolution");
    for (const name of shared) {
      expect(fragmentUniforms.get(name), name).toBe(vertexUniforms.get(name));
    }
  });

  it("actually reads every uniform it declares", () => {
    const declared = [
      ...ditherFieldFragmentShader.matchAll(/uniform\s+(?:(?:lowp|mediump|highp)\s+)?\w+\s+(u_\w+)/g),
    ].map((match) => match[1]);

    expect(declared.length).toBeGreaterThan(0);
    for (const name of declared) {
      const uses = ditherFieldFragmentShader.split(name).length - 1;
      expect(uses, `${name} is declared but never read`).toBeGreaterThan(1);
    }
  });
});
