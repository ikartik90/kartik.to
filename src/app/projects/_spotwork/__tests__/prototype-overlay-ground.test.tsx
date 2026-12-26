import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { createRef, type ReactNode } from "react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NAV, SIDEBAR } from "../copy";
import { PrototypeOverlay, type OverlayHandle } from "../prototype-overlay";

// jsdom has no WebGL for the ground.
vi.mock("@/components/shaders/prism-fold", () => ({ PrismFold: () => null }));

// The prototype's code, arrived or not.
let liveApp: Record<string, unknown> | undefined;
const APP = {
  CheckInsApp: () => <main data-testid="app" />,
  GeoContext: ({ children }: { children: ReactNode }) => children,
  demoOf: () => undefined,
  demoFencesOf: () => undefined,
};
vi.mock("../use-live-app", () => ({ useLiveApp: () => liveApp }));
beforeEach(() => (liveApp = undefined));

// jsdom ships no `<dialog>` behaviour.
beforeAll(() => {
  // jsdom has no document timeline, which the veil's fade is timed on.
  Object.defineProperty(document, "timeline", { value: { currentTime: 0 }, configurable: true });
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});
afterEach(cleanup);

// Stand-ins for the overlay's animations, each under way until the test finishes it.
let moving: Animation[] = [];
function animate(this: Element) {
  let end!: () => void;
  const finished = new Promise<Animation>((resolve) => (end = () => resolve(animation)));
  const animation = { finished, finish: () => end(), cancel: () => {}, pause: () => {} } as unknown as Animation;
  moving.push(animation);
  return animation;
}
const finishMoving = () => act(async () => moving.splice(0).forEach((animation) => animation.finish()));

/** A screen `width` × `height` px, touch or not, as `matchMedia` answers the overlay's queries in rem. */
function screenOf({ width, height, coarse }: { width: number; height: number; coarse: boolean }) {
  const holds = (feature: string) => {
    const [, name, op, value] = /^\(?\s*([\w-]+)\s*(:|<|>)\s*([\w.]+)\s*\)?$/.exec(feature.trim()) ?? [];
    const px = Number.parseFloat(value) * 16;
    if (name === "orientation") return value === (width >= height ? "landscape" : "portrait");
    if (name === "any-pointer") return value === (coarse ? "coarse" : "fine");
    if (name === "prefers-color-scheme" || name === "prefers-reduced-motion") return false;
    const size = name.includes("width") ? width : height;
    if (name.startsWith("min-")) return size >= px;
    if (name.startsWith("max-")) return size <= px;
    return op === "<" ? size < px : op === ">" ? size > px : size === px;
  };
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query) =>
      ({
        matches: query.split(",").some((part) => part.replace(/^\s*screen\s*(and)?/, "").split(" and ").filter((f) => f.trim()).every(holds)),
        media: query,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
}

beforeEach(() => {
  moving = [];
  HTMLElement.prototype.animate = animate as unknown as HTMLElement["animate"];
  // jsdom can't style the backdrop, and says so.
  const styleOf = window.getComputedStyle.bind(window);
  vi.spyOn(window, "getComputedStyle").mockImplementation((el) => styleOf(el));
});
afterEach(() => {
  delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
  vi.restoreAllMocks();
});

describe("the prototype overlay", () => {
  it("stays open on a press on the shader round the window, and closes from its Close once its closing has played", async () => {
    const onClose = vi.fn();
    render(<PrototypeOverlay open onClose={onClose} themeClassName="" />);
    const stage = document.querySelector<HTMLElement>("[data-tour-bounds]")!;
    fireEvent.click(stage);
    fireEvent.click(stage.firstElementChild!);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(within(stage).getByRole("button", { name: "Close" }));
    expect(moving.length).toBeGreaterThan(0);
    expect(onClose).not.toHaveBeenCalled();
    await finishMoving();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes on Escape once its closing has played, however often it's pressed", async () => {
    const onClose = vi.fn();
    render(<PrototypeOverlay open onClose={onClose} themeClassName="" />);
    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    const closing = moving.length;
    expect(closing).toBeGreaterThan(0);
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(moving.length).toBe(closing);
    expect(onClose).not.toHaveBeenCalled();
    await finishMoving();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("closes from its handle as from its Close, once its closing has played", async () => {
    const onClose = vi.fn();
    const ref = createRef<OverlayHandle>();
    render(<PrototypeOverlay ref={ref} open onClose={onClose} themeClassName="" />);
    act(() => ref.current!.close());
    expect(onClose).not.toHaveBeenCalled();
    await finishMoving();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("tells whoever opened it each project it shows, from the one it opens on", () => {
    const onProject = vi.fn();
    render(
      <PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} onProject={onProject} />,
    );
    expect(onProject).toHaveBeenLastCalledWith("check-ins");
    const nav = screen.getByRole("navigation", { name: NAV.label });
    fireEvent.click(within(nav).getByRole("button", { name: "Design system" }));
    expect(onProject).toHaveBeenLastCalledWith("design-system");
  });

  it("opens on the projects' menu below the window, held open until the first press, key or scroll in it", () => {
    for (const interact of [
      (node: Element) => fireEvent.pointerDown(node),
      (node: Element) => fireEvent.keyDown(node, { key: "Tab" }),
      (node: Element) => fireEvent.wheel(node),
    ]) {
      const { unmount } = render(<PrototypeOverlay open onClose={() => {}} themeClassName="" />);
      const nav = screen.getByRole("navigation", { name: NAV.label });
      expect(nav.hasAttribute("data-expanded")).toBe(true);
      act(() => interact(document.querySelector("[data-tour-bounds]")!));
      expect(nav.hasAttribute("data-expanded")).toBe(false);
      unmount();
    }
  });

  describe("with room for its window", () => {
    beforeEach(() => {
      vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1440);
      vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(900);
    });

    it("draws the browser's frame, the dock and About before the prototype's code arrives, the page under the bar veiled", () => {
      render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />);
      const frame = document.querySelector("[data-overlay-motion=window]")!;
      expect(frame.textContent).toContain("dashboard.spotwork.co");
      expect(frame.querySelector("[data-app-veil]")).not.toBeNull();
      expect(screen.getByRole("navigation", { name: NAV.label })).toBeTruthy();
      expect(screen.getAllByRole("button", { name: SIDEBAR.open }).length).toBeGreaterThan(0);
    });

    it("draws the design system's bar too, until its site brings its own", () => {
      render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "design-system" }} />);
      const frame = document.querySelector("[data-overlay-motion=window]")!;
      expect(frame.textContent).toContain("design-system.spotwork.co");
    });

    it("hides its docked sheet from the sheet's toggle on a tablet on its side, and docks it again from the same spot", async () => {
      screenOf({ width: 1180, height: 820, coarse: true });
      render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />);
      const sheet = screen.getByRole("complementary", { name: "About the project", hidden: true });
      expect(sheet.hasAttribute("inert")).toBe(false);

      fireEvent.click(within(sheet).getByRole("button", { name: SIDEBAR.hide }));
      expect(sheet.hasAttribute("inert")).toBe(true);

      fireEvent.click(screen.getByRole("button", { name: SIDEBAR.open }));
      expect(sheet.hasAttribute("inert")).toBe(false);
      expect(within(sheet).getByRole("button", { name: SIDEBAR.hide })).toBeTruthy();
    });

    it.each([
      ["a phone upright", { width: 390, height: 844, coarse: true }, true],
      ["a phone on its side", { width: 844, height: 390, coarse: true }, true],
      ["a tablet upright", { width: 820, height: 1180, coarse: true }, false],
      ["a desktop", { width: 1440, height: 900, coarse: false }, false],
    ])("on %s, lists the projects from an icon button only on a phone", (_, size, listed) => {
      screenOf(size);
      render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />);
      const nav = screen.getByRole("navigation", { name: NAV.label });
      expect(within(nav).queryByRole("button", { name: NAV.label }) !== null).toBe(listed);
    });

    it("on a touch screen upright, lays a blur over the cards that go behind the window, and nowhere else", () => {
      screenOf({ width: 390, height: 844, coarse: true });
      const { unmount } = render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />);
      expect(document.querySelector("[data-sheet-hood]")).not.toBeNull();
      unmount();
      screenOf({ width: 1440, height: 900, coarse: false });
      render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />);
      expect(document.querySelector("[data-sheet-hood]")).toBeNull();
    });

    it("brings that blur in as the cards leave their rest, so the ground is clear until then", () => {
      screenOf({ width: 390, height: 844, coarse: true });
      render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />);
      const scroller = document.querySelector("[data-sheet-hood]")!.parentElement!;
      const shownAt = (top: number) => {
        scroller.scrollTop = top;
        fireEvent.scroll(scroller);
        return scroller.style.getPropertyValue("--hood-shown");
      };
      expect([0, 20, 40, 400, -30].map(shownAt)).toEqual(["0", "0.5", "1", "1", "0"]);
    });

    it("measures the window's stage with its padding, which changes as it turns upright", () => {
      const observe = vi.spyOn(ResizeObserver.prototype, "observe");
      render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />);
      const stage = document.querySelector("[data-tour-bounds]");
      expect(observe.mock.calls.filter(([node]) => node === stage)).toEqual([[stage, { box: "border-box" }]]);
    });

    it("keeps its docked sheet from 1440px, with no toggle to hide it", () => {
      screenOf({ width: 1440, height: 900, coarse: false });
      render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />);
      const sheet = screen.getByRole("complementary", { name: "About the project", hidden: true });
      expect(sheet.hasAttribute("inert")).toBe(false);
      expect(within(sheet).queryByRole("button", { name: SIDEBAR.hide })).toBeNull();
    });

    describe("frame by frame", () => {
      let frames: FrameRequestCallback[] = [];
      beforeEach(() => {
        frames = [];
        vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => frames.push(callback));
        vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
      });
      afterEach(() => vi.useRealTimers());
      const drawFrame = () => {
        act(() => frames.splice(0).forEach((frame) => frame(0)));
        act(() => vi.runOnlyPendingTimers());
      };

      it("with the app's code already here, draws the frame, the dock and About veiled, and builds the app once the opening has played", async () => {
        liveApp = APP;
        render(<PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />);
        expect(document.querySelector("[data-app-veil]")).not.toBeNull();
        expect(screen.getByRole("navigation", { name: NAV.label })).toBeTruthy();
        expect(screen.getAllByRole("button", { name: SIDEBAR.open }).length).toBeGreaterThan(0);

        drawFrame();
        drawFrame();
        expect(screen.queryByTestId("app")).toBeNull();
        await finishMoving();
        drawFrame();
        expect(screen.getByTestId("app")).toBeTruthy();
        expect(document.querySelector("[data-app-veil]")).not.toBeNull();
      });

      it("fades the page's veil off once the app arrives", async () => {
        const { rerender } = render(
          <PrototypeOverlay open onClose={() => {}} themeClassName="" initial={{ project: "check-ins" }} />,
        );
        await finishMoving();
        liveApp = APP;
        rerender(<PrototypeOverlay open onClose={() => {}} themeClassName="x" initial={{ project: "check-ins" }} />);
        drawFrame();
        expect(screen.getByTestId("app")).toBeTruthy();
        expect(document.querySelector("[data-app-veil]")).not.toBeNull();
        await finishMoving();
        expect(document.querySelector("[data-app-veil]")).toBeNull();
      });
    });
  });
});
