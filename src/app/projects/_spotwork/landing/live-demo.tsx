"use client";

import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { css, cx } from "../../../../../styled-system/css";
import { DemoCursor } from "@/components/demo/demo-cursor";
import { useReducedMotion } from "@/components/shaders/use-shader-policy";
import { ABOUT, aboutOf, type Story } from "../about-stories";
import { BAR_HEIGHT, BrowserBar, type BarHistory } from "../browser-bar/browser-bar";
import { CheckInsApp } from "../check-ins-app";
import { shiftStart } from "../data";
import { DesignSystem } from "../design-system";
import { GeoContext, ONLINE } from "../geo";
import { openOn, stillScrollers, useDemo } from "../demo";
import { actsOf, demoFencesOf, demoOf } from "../demos";
import type { Choice } from "../project-nav";
import { pageOf, windowOf } from "../prototype-overlay";
import { manrope, poppins, spotworkTheme } from "../theme";
import { viewOf, wholeView, type Box, type Size, type View } from "./camera";

// A card's cover plays its project's demo in the live app while the whole card is in view, from the start
// each time it comes into view, and again after a pause while it stays there. The app takes no pointer: the card under it is what's pressed.
// The window is laid out at 1440×900, then scaled to the card's window, which has its shape.

const WINDOW = { width: 1440, height: 900 };
const ACCENT = "var(--sw-colors-blue-ribbon-700)";
const THEME = cx(poppins.variable, manrope.variable, spotworkTheme);
const SPOTWORK_CURSOR = css.raw({ "--cursor-ink": "var(--sw-glyph-selected)", "--cursor-edge": "var(--sw-surface-selected)" });
// Between one run's end and the next.
const REPLAY_MS = 2000;
// It plays only while its whole face shows; a hair under 1, as one resting on the carousel's edge can sit a subpixel out.
const WHOLE = 0.99;
// How long nothing may scroll before a card builds its app, or builds it afresh to start.
const STILL_MS = 150;

// When the page or a carousel last scrolled, or a card last built its app. Building one takes frames, so it waits for
// the scrolling to stop, and the cards take turns.
let busy = -Infinity;
const onScroll = (event: Event) => {
  if (!(event.target instanceof Element && event.target.closest("[data-cover]"))) busy = Date.now();
};

/** Calls `then` once `after` ms have passed and all has been still for a beat; returns a cancel. */
function whenStill(then: () => void, after = 0) {
  const from = Date.now();
  const check = () => {
    const wait = Math.max(from + after, busy + STILL_MS) - Date.now();
    if (wait > 0) return void (timer = setTimeout(check, wait));
    busy = Date.now();
    then();
  };
  let timer = setTimeout(check, 0);
  return () => clearTimeout(timer);
}
const untilStill = () => new Promise<void>((resolve) => void whenStill(resolve));

const windowStyle = css({
  position: "absolute",
  inset: 0,
  overflow: "clip",
  pointerEvents: "none",
  // Nothing in it a layer of its own: Safari draws each at the app's full size, however small the card shows it.
  "& *, & *::before, & *::after": { willChange: "auto !important" },
});
const scaledStyle = css({ display: "flex", flexDirection: "column", transformOrigin: "0 0" });
const contentsStyle = css({ display: "contents" });
// A scene is seen only once it's open: the next run opens unseen over the last.
const layerStyle = css({
  position: "absolute",
  insetInlineStart: 0,
  insetBlockStart: 0,
  "&[data-opening]": { opacity: 0 },
  "&[data-first]": { transition: "opacity 300ms ease" },
});

// Of the app, only the piece shown is drawn, on the tile's own ground.
const soloStyle = css({ visibility: "hidden", "& [data-solo]": { visibility: "visible" } });

/**
 * One scene of a demo in place of the whole: opened unseen up to `shown`, a selector, then played over and over with
 * that piece alone drawn, dressed by `className`. `frame` gives what the tile frames round it, in the window's own px.
 * `rolls` when it can play again from where it ends, without the app started afresh.
 */
export type Scene = { version: string; name?: string; shown: string; className?: string; frame: (piece: Box) => Box; rolls?: boolean };

/** The first demo the project's About sheet lists, on its version; the design system has none, so its site stands still. */
function coverOf(project: string): { choice?: Choice; name?: string } {
  if (project === "design-system") return { choice: { project } };
  const about = aboutOf(project);
  const sections: Story[] = about ? ABOUT[about].sections : [];
  const demo = sections.flatMap((section) => section.demos ?? [])[0];
  return demo ? { choice: { project, version: demo.version }, name: demo.name } : {};
}

const transformOf = ({ scale, x, y }: View) => (x || y ? `translate(${x}px, ${y}px) scale(${scale})` : `scale(${scale})`);

const DesignSystemBar = (history: BarHistory) => (
  <BrowserBar url={windowOf("design-system")!.url} accent={ACCENT} history={history} />
);

const layerOf = (box: HTMLElement | null, run: number) => box?.querySelector<HTMLElement>(`[data-app-run="${run}"]`) ?? null;

/** Apart from the cursor, which moves on every step, and the card's hover. `run`: the app starts afresh with each. */
const DemoWindow = memo(function DemoWindow({ choice, name, anchor, run }: { choice: Choice; name?: string; anchor: number; run: number }) {
  const site = windowOf(choice.project);
  if (!site) return null;
  if (site.site === "design-system") {
    return <DesignSystem width={WINDOW.width} height={WINDOW.height - BAR_HEIGHT} bar={DesignSystemBar} />;
  }
  return (
    <GeoContext value={ONLINE}>
      <BrowserBar url={site.url} accent={ACCENT} />
      <CheckInsApp
        key={run}
        anchor={anchor}
        width={WINDOW.width}
        height={WINDOW.height - BAR_HEIGHT}
        initialPage={pageOf(choice)}
        fences={demoFencesOf(choice, name)}
      />
    </GeoContext>
  );
});

/**
 * `near`: whether its carousel is near the window, for the app to be built before the card slides in. `onShown`: once
 * the app's first drawn.
 */
export function LiveDemo({
  project,
  scene,
  paused,
  near,
  onShown,
}: {
  project: string;
  /** Must be stable. */
  scene?: Scene;
  paused: boolean;
  near: boolean;
  onShown?: () => void;
}) {
  const [{ choice, name }] = useState(() =>
    scene ? { choice: { project, version: scene.version }, name: scene.name } : coverOf(project),
  );
  const box = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState<Size>();
  const [inView, setInView] = useState(false);
  const [anchor] = useState(() => shiftStart(new Date()));
  const reduced = useReducedMotion();
  const { cursor, playing, play, stop } = useDemo(box);

  useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    const measure = () => setRoom({ width: node.clientWidth, height: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Each box the app scrolls, clipped as it comes.
  useLayoutEffect(() => {
    const node = box.current;
    if (!node) return;
    const observer = new MutationObserver((records) => {
      for (const record of records) for (const added of record.addedNodes) if (added instanceof Element) stillScrollers(added);
    });
    observer.observe(node, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const listen = (event: Event) => onScroll(event);
    document.addEventListener("scroll", listen, { capture: true, passive: true });
    return () => document.removeEventListener("scroll", listen, { capture: true });
  }, []);

  // The card's face.
  useEffect(() => {
    const node = box.current?.closest("[data-cover]");
    if (!node) return;
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setInView(entry.intersectionRatio >= WHOLE);
      },
      { threshold: WHOLE },
    );
    seen.observe(node);
    return () => seen.disconnect();
  }, []);

  // What the scene is framed on, in the window's own px, and the run it was opened for.
  const [opened, setOpened] = useState<{ run: number; frame: Box }>();
  const view = !room ? undefined : opened ? viewOf(room, opened.frame) : wholeView(room, WINDOW);
  const scale = view?.scale ?? 0;

  const [built, setBuilt] = useState(false);
  useEffect(() => {
    if (!near || !scale || built) return;
    return whenStill(() => setBuilt(true));
  }, [near, scale, built]);

  // A page of scenes keeps only those near the window built.
  if (scene && built && !near) {
    setBuilt(false);
    setOpened(undefined);
  }

  // Each time it goes live the app starts afresh, and again for each replay; the first run plays on the app as built.
  const playable = !!choice && !!demoOf(choice, () => null, name);
  const ready = playable && built && inView && !paused && !reduced;
  const [live, setLive] = useState(false);
  // Out of view, it stops once all is still, not mid-drag: stopping restyles the app. Back in view by then, it starts
  // afresh all the same.
  const [leaving, setLeaving] = useState(false);
  if (live && !ready && !leaving) setLeaving(true);
  useEffect(() => {
    if (!leaving) return;
    return whenStill(() => {
      setLeaving(false);
      setLive(false);
    });
  }, [leaving]);
  useEffect(() => {
    if (!ready || live) return;
    return whenStill(() => setLive(true));
  }, [ready, live]);
  const [runs, setRuns] = useState(0);
  const [wasLive, setWasLive] = useState(false);
  if (live !== wasLive) {
    setWasLive(live);
    if (live) setRuns((n) => n + 1);
  }

  const run = scene?.rolls ? 0 : Math.max(runs - 1, 0);
  const open = !scene || opened?.run === run;
  useEffect(() => {
    if (!live || !choice || !open) return;
    const steps = scene ? actsOf(choice, () => layerOf(box.current, run), name)?.scene : demoOf(choice, () => box.current, name);
    play(steps ?? [], untilStill, !scene);
    return stop;
  }, [live, open, run, runs, scene, choice, name, play, stop]);

  // A run that ends on its own, not one stopped as the card goes.
  const [wasPlaying, setWasPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  if (playing !== wasPlaying) {
    setWasPlaying(playing);
    if (!playing && live) setEnded(true);
  }
  useEffect(() => {
    if (!ended) return;
    return whenStill(() => {
      setEnded(false);
      if (live && !leaving) setRuns((n) => n + 1);
    }, REPLAY_MS);
  }, [ended, live, leaving]);

  const drawn = built && !!choice && !!windowOf(choice.project) && scale > 0;
  // A scene's last run stays up till the next is open.
  const layers = scene ? [...new Set([opened?.run ?? run, run])] : [0];
  useLayoutEffect(() => {
    if (drawn && (!scene || opened)) onShown?.();
  }, [drawn, scene, opened, onShown]);

  useEffect(() => {
    const node = layerOf(box.current, run);
    if (!drawn || !node || !scene || !choice) return;
    let gone = false;
    void openOn(node, actsOf(choice, () => node, name)?.opening ?? [], scene.shown, () => gone).then((part) => {
      const page = node.getBoundingClientRect();
      if (!part || gone) return;
      const at = part.getBoundingClientRect();
      const scale = page.width / WINDOW.width;
      const own = { x: (at.x - page.x) / scale, y: (at.y - page.y) / scale, width: at.width / scale, height: at.height / scale };
      part.setAttribute("data-solo", "");
      setOpened({ run, frame: scene.frame(own) });
    });
    return () => {
      gone = true;
    };
  }, [drawn, run, scene, choice, name]);

  return (
    <div ref={box} className={windowStyle} inert>
      {drawn && (
        <>
          {layers.map((layer) => (
            <div
              key={layer}
              className={cx(scaledStyle, scene && cx(layerStyle, soloStyle, scene.className), THEME)}
              data-app-run={layer}
              data-opening={scene && layer !== opened?.run ? "" : undefined}
              data-first={scene && layer === 0 ? "" : undefined}
              style={{ ...WINDOW, transform: view && transformOf(view), "--window-scale": scale } as CSSProperties}
            >
              <DemoWindow choice={choice} name={name} anchor={anchor} run={scene ? layer : run} />
            </div>
          ))}
          <div className={cx(THEME, contentsStyle)}>
            <DemoCursor {...cursor} css={SPOTWORK_CURSOR} />
          </div>
        </>
      )}
    </div>
  );
}
