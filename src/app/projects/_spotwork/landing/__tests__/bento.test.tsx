import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { firstFoldHeld } from "@/utils/first-fold";
import { Bento } from "../bento";
import { BENTO_TILES } from "../bento-tiles";

vi.mock("../../live-app", () => ({
  LiveDemo: (props: { project: string; near: boolean; scene: { version: string; name?: string } }) => (
    <i data-scene={[props.project, props.scene.version, props.scene.name].filter(Boolean).join(" ")} data-near={props.near} />
  ),
  ComponentsMontage: () => <i data-scene="montage" />,
  RiskScene: () => <i data-scene="risk" />,
}));
vi.mock("@/utils/site-styles", () => ({ loadSiteStyles: () => Promise.resolve() }));

let views: { callback: IntersectionObserverCallback; node: Element }[] = [];
let reduced = false;

/** Tells the `i`th tile's scene how much of it is on screen. */
const show = (i: number, ratio: number) =>
  act(() => {
    const stage = document.querySelectorAll("[data-stage]")[i];
    for (const { callback, node } of views)
      if (node === stage)
        callback(
          [{ isIntersecting: ratio > 0, intersectionRatio: ratio, boundingClientRect: { height: 200 }, rootBounds: { height: 900 } } as unknown as IntersectionObserverEntry],
          {} as IntersectionObserver,
        );
  });
/** Every tile near the window, or none. */
const near = (isIntersecting: boolean) =>
  act(() => {
    for (const { callback, node } of views)
      if (node.matches("[data-stage]"))
        callback([{ isIntersecting, intersectionRatio: 0, boundingClientRect: { height: 200 }, rootBounds: { height: 900 } } as unknown as IntersectionObserverEntry], {} as IntersectionObserver);
  });
const scenes = () => [...document.querySelectorAll("[data-scene]")].map((scene) => scene.getAttribute("data-scene"));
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

  it("plays the prototype's own scenes, out of reach of the keys and the pointer, then lets the rest of the page go on", async () => {
    render(<Bento paused={false} onOpen={() => {}} />);
    await waitFor(() => expect(scenes()).toContain("risk"));
    near(true);
    expect(scenes()).toEqual([
      "montage",
      "check-ins company geofence-map",
      "check-ins admin",
      "risk",
      "activation-and-retention activation new-company",
      "activation-and-retention final schedule",
    ]);
    expect(stages().every((stage) => stage.hasAttribute("inert"))).toBe(true);
    expect(firstFoldHeld()).toBe(false);
  });

  it("keeps only the tiles near the window built", async () => {
    render(<Bento paused={false} onOpen={() => {}} />);
    await waitFor(() => expect(scenes()).toContain("risk"));
    near(true);
    expect(document.querySelectorAll("[data-near=true]")).toHaveLength(4);
    near(false);
    expect(document.querySelectorAll("[data-near=true]")).toHaveLength(0);
    expect(scenes()).not.toContain("montage");
  });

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
