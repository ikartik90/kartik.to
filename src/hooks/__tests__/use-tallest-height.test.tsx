// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTallestHeight } from "../use-tallest-height";

function Box({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useTallestHeight(ref, active);
  return <div ref={ref} data-testid="box" />;
}

describe("useTallestHeight", () => {
  let height = 448;
  let resized = () => {};
  const grow = (to: number) => {
    height = to;
    resized();
  };

  beforeEach(() => {
    height = 448;
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(() => height);
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe() {}
        disconnect() {
          resized = () => {};
        }
      },
    );
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const tallest = (el: HTMLElement) => el.style.getPropertyValue("--tallest-height");

  it("grows with the element and never shrinks with it", () => {
    const box = render(<Box active />).getByTestId("box");
    expect(tallest(box)).toBe("448px");
    grow(120);
    expect(tallest(box)).toBe("448px");
    grow(501);
    expect(tallest(box)).toBe("502px");
  });

  it("starts over each time it is active, keeping the last until then", () => {
    const view = render(<Box active />);
    const box = view.getByTestId("box");
    view.rerender(<Box active={false} />);
    grow(200);
    expect(tallest(box)).toBe("448px");
    view.rerender(<Box active />);
    expect(tallest(box)).toBe("200px");
  });
});
