// @vitest-environment jsdom
import { ShaderMount } from "@paper-design/shaders";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SHADER_STYLES_SCRIPT } from "../shader-styles";

const styles = () => [...document.querySelectorAll("style[data-paper-shader]")];
/** Mounts a shader as far as jsdom, which has no WebGL, lets it: past its styles. */
function mountShader() {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
  try {
    new ShaderMount(document.createElement("div"), "", {});
  } catch {}
}

describe("the shader styles' script", () => {
  beforeEach(() => {
    document.head.innerHTML = "<title>Page</title>";
  });

  it("puts the library's own rules first in the head", () => {
    mountShader();
    const [library] = styles();
    expect(library).toBeDefined();
    library.remove();

    window.eval(SHADER_STYLES_SCRIPT);
    expect(document.head.firstElementChild).toBe(styles()[0]);
    expect(styles()[0].textContent).toBe(library.textContent);
  });

  it("leaves the library's first shader none to add", () => {
    window.eval(SHADER_STYLES_SCRIPT);
    mountShader();
    expect(styles()).toHaveLength(1);
  });
});
