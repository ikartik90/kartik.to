import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { firstFoldHeld } from "@/utils/first-fold";
import { Bento } from "../bento";
import { BENTO_TILES } from "../bento-tiles";

let views: { callback: IntersectionObserverCallback; node: Element }[] = [];
let reduced = false;

/** Tells the `i`th tile's scene how much of it is on screen. */
const show = (i: number, ratio: number) =>
  act(() => {
    const view = views.filter(({ node }) => node.matches("[data-stage]"))[i];
    view.callback(
      [{ intersectionRatio: ratio, boundingClientRect: { height: 200 }, rootBounds: { height: 900 } } as unknown as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
  });
const stages = () => [...document.querySelectorAll("[data-stage]")];
const playing = () => stages().map((stage) => stage.hasAttribute("data-playing"));

beforeEach(() => {
  views = [];
  reduced = false;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private callback: IntersectionObserverCallback) {}
      observe(node: Element) {
        views.push({ callback: this.callback, node });
      }
      disconnect() {}
    },
  );
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: query.includes("reduced-motion") && reduced,
    addEventListener() {},
    removeEventListener() {},
  }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Bento", () => {
  it("is a link per feature to its project, all three among them", () => {
    render(<Bento paused={false} base="/dive" onOpen={() => {}} />);
    const links = screen.getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual(BENTO_TILES.map(({ project }) => `/dive/projects/${project}`));
    expect(new Set(BENTO_TILES.map(({ project }) => project)).size).toBe(3);
  });

  it("opens the pressed tile's project over the page", async () => {
    const onOpen = vi.fn();
    render(<Bento paused={false} onOpen={onOpen} />);
    fireEvent.click(screen.getByRole("link", { name: /drag/ }));
    await waitFor(() => expect(onOpen).toHaveBeenCalledExactlyOnceWith("activation-and-retention"));
  });

  it("draws every scene, out of reach of the keys and the pointer, then lets the rest of the page go on", async () => {
    render(<Bento paused={false} onOpen={() => {}} />);
    expect(firstFoldHeld()).toBe(true);
    await waitFor(() => expect(stages().every((stage) => stage.childElementCount === 1)).toBe(true), { timeout: 15_000 });
    expect(stages().every((stage) => stage.hasAttribute("inert"))).toBe(true);
    expect(firstFoldHeld()).toBe(false);
  }, 20_000);

  it("plays only the tiles on screen, and none while a project is open", () => {
    const { rerender } = render(<Bento paused={false} onOpen={() => {}} />);
    expect(playing()).not.toContain(true);
    show(1, 1);
    expect(playing().indexOf(true)).toBe(1);
    rerender(<Bento paused onOpen={() => {}} />);
    expect(playing()).not.toContain(true);
    rerender(<Bento paused={false} onOpen={() => {}} />);
    show(1, 0.1);
    expect(playing()).not.toContain(true);
  });

  it("plays nothing when motion is reduced", () => {
    reduced = true;
    render(<Bento paused={false} onOpen={() => {}} />);
    show(1, 1);
    expect(playing()).not.toContain(true);
  });
});
