// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useVisibleViewport } from "../use-visible-viewport";

class FakeViewport extends EventTarget {
  height = 664;
  scale = 1;
  offsetTop = 0;
  show(height: number, scale = 1) {
    Object.assign(this, { height, scale });
    this.dispatchEvent(new Event("resize"));
  }
}

function Box({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useVisibleViewport(ref, active);
  return <div ref={ref} data-testid="box" />;
}

describe("useVisibleViewport", () => {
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

  it("halves it on a whole pixel", () => {
    const box = render(<Box active />).getByTestId("box");
    viewport.show(853);
    expect(box.style.getPropertyValue("--visible-half")).toBe("426px");
  });

  it("does not take a pinch zoom for a keyboard", () => {
    const box = render(<Box active />).getByTestId("box");
    viewport.show(332, 2);
    expect(heightOf(box)).toBe("664px");
  });

  it("follows the page as the browser slides it up under a keyboard", () => {
    const box = render(<Box active />).getByTestId("box");
    expect(box.style.getPropertyValue("--visible-top")).toBe("0px");
    viewport.offsetTop = 120;
    viewport.dispatchEvent(new Event("scroll"));
    expect(box.style.getPropertyValue("--visible-top")).toBe("120px");
    viewport.show(332, 2);
    expect(box.style.getPropertyValue("--visible-top")).toBe("0px");
  });

  it("sets nothing until active, and stops where it is after", () => {
    const view = render(<Box active={false} />);
    const box = view.getByTestId("box");
    expect(heightOf(box)).toBe("");
    view.rerender(<Box active />);
    expect(heightOf(box)).toBe("664px");
    view.rerender(<Box active={false} />);
    viewport.show(328);
    expect(heightOf(box)).toBe("664px");
  });
});
