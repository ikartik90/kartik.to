// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useVisibleHeight } from "../use-visible-height";

class FakeViewport extends EventTarget {
  height = 664;
  scale = 1;
  show(height: number, scale = 1) {
    Object.assign(this, { height, scale });
    this.dispatchEvent(new Event("resize"));
  }
}

function Box({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useVisibleHeight(ref, active);
  return <div ref={ref} data-testid="box" />;
}

describe("useVisibleHeight", () => {
  let viewport: FakeViewport;
  beforeEach(() => {
    viewport = new FakeViewport();
    vi.stubGlobal("visualViewport", viewport);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const heightOf = (el: HTMLElement) => el.style.getPropertyValue("--visible-height");

  it("follows the height an on-screen keyboard leaves", () => {
    const box = render(<Box active />).getByTestId("box");
    expect(heightOf(box)).toBe("664px");
    viewport.show(328);
    expect(heightOf(box)).toBe("328px");
  });

  it("does not take a pinch zoom for a keyboard", () => {
    const box = render(<Box active />).getByTestId("box");
    viewport.show(332, 2);
    expect(heightOf(box)).toBe("664px");
  });

  it("sets nothing until active, and clears it after", () => {
    const view = render(<Box active={false} />);
    const box = view.getByTestId("box");
    expect(heightOf(box)).toBe("");
    view.rerender(<Box active />);
    expect(heightOf(box)).toBe("664px");
    view.rerender(<Box active={false} />);
    viewport.show(328);
    expect(heightOf(box)).toBe("");
  });
});
