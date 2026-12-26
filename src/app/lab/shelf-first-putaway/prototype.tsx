"use client";

import {
  useEffect,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { css, cva, cx } from "../../../../styled-system/css";
import { Presence, useClosing } from "@/components/presence";
import { Button } from "@/components/ui/button";
import { PropertiesPanel } from "@/components/ui/properties-panel";
import { Tooltip } from "@/components/ui/tooltip";
import { isBottomSheetLayout } from "@/data/media-queries";
import { useDismiss } from "@/hooks/use-dismiss";
import { PANEL_RESERVED_ATTR } from "@/hooks/use-properties-panel-inset";
import { DialogLayer } from "./dialogs";
import { gstoreTheme } from "./palette";
import { NavBar, StatusBar } from "./parts";
import { initialState, reduce } from "./putaway";
import { Scanner } from "./scanner";
import { SCENARIOS, shelfLabels } from "./scenarios";
import { PutawayScreen, TaskListScreen, TaskScreen } from "./screens";
import { SheetStack } from "./sheet-frame";
import { SheetLayer } from "./sheets";
import { PutawayContext } from "./store";

const SCREENS = {
  tasks: TaskListScreen,
  task: TaskScreen,
  putaway: PutawayScreen,
};

const DEPTH = { tasks: 0, task: 1, putaway: 2 } as const;

const VIEWS = ["tasks", "task", "putaway"] as const;

const layerStyle = css({ position: "absolute", inset: 0 });

const screensStyle = css({
  position: "relative",
  display: "flex",
  flex: "1 0 0",
  minWidth: 0,
  backgroundColor: "var(--gs-screen)",
});

// Android's activity transitions: 96dp along fast_out_extra_slow_in. A screen opened fades in quickly over the one
// it covers; a screen closed fades out quickly as it slides off the one under it. Deeper screens come later, so on top.
const screenStyle = css({
  position: "absolute",
  inset: 0,
  display: "flex",
  "[data-nav=forward] > :not([data-closing]) > &": {
    transition: "translate 450ms var(--gs-ease-emphasized), opacity 83ms linear 50ms",
    _starting: { translate: "96px 0", opacity: 0 },
  },
  "[data-nav=forward] > [data-closing] > &": {
    translate: "-96px 0",
    transition: "translate 450ms var(--gs-ease-emphasized)",
  },
  "[data-nav=back] > :not([data-closing]) > &": {
    transition: "translate 450ms var(--gs-ease-emphasized)",
    _starting: { translate: "-96px 0" },
  },
  "[data-nav=back] > [data-closing] > &": {
    translate: "96px 0",
    opacity: 0,
    transition: "translate 450ms var(--gs-ease-emphasized), opacity 83ms linear 35ms",
  },
});

// A sheet's scrim fades as long as Compose's sheet slides; a dialog's as long as Android's dialog fades.
const scrimStyle = cva({
  base: {
    position: "absolute",
    inset: 0,
    backgroundColor: "var(--gs-scrim)",
    _starting: { opacity: 0 },
    "[data-closing] > * > &": { opacity: 0 },
  },
  variants: {
    kind: {
      sheet: { transition: "opacity 300ms var(--gs-ease-standard)" },
      dialog: { transition: "opacity 150ms var(--gs-ease-cubic)" },
    },
  },
});

function ScreenSlot({ children }: { children: ReactNode }) {
  const closing = useClosing();
  return (
    <div className={screenStyle} inert={closing} aria-hidden={closing || undefined}>
      {children}
    </div>
  );
}

// `padding: none` overrides the site's own padding on `main` (globals.css).
const pageStyle = css({
  minHeight: "100dvh",
  display: "flex",
  padding: "none",
  backgroundColor: "bg.canvas",
  "--chrome-band": "token(spacing.5xl)",
  _bottomSheet: {
    "--chrome-band": "calc(token(spacing.md) + token(spacing.4xl))",
  },
});

const canvasStyle = css({
  flex: 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  paddingBlock: "var(--chrome-band)",
  paddingInline: "xxl",
});

const triggerStyle = css({
  position: "fixed",
  insetBlockStart: "xxl",
  insetInlineEnd: "xxl",
  zIndex: 2,
});

/**
 * One step of the modal stack. Only the top one is live: it has the focus, and Escape, ahead of the scanner panel
 * when it opened after it. The ones under it are inert.
 */
function Layer({
  kind,
  live,
  onClose,
  children,
}: {
  kind: "sheet" | "dialog";
  live: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const closing = useClosing();
  const hidden = !live || closing;
  const ref = useRef<HTMLDivElement>(null);
  useDismiss({ ref, onDismiss: onClose, dismissOnOutsidePointer: false, enabled: !hidden });
  useEffect(() => {
    const box = ref.current?.querySelector<HTMLElement>("[role=dialog]");
    if (!hidden && !box?.contains(document.activeElement)) box?.focus({ preventScroll: true });
  }, [hidden]);
  return (
    <div ref={ref} className={layerStyle} inert={hidden} aria-hidden={hidden || undefined}>
      <div aria-hidden className={scrimStyle({ kind })} onClick={kind === "sheet" ? onClose : undefined} />
      {children}
    </div>
  );
}

export function Prototype() {
  const [state, dispatch] = useReducer(reduce, undefined, initialState);
  const [scenario, setScenario] = useState(SCENARIOS[0].id);
  const [aim, setAim] = useState<string | null>(SCENARIOS[0].aim ?? null);
  const [unreadable, setUnreadable] = useState(false);
  const [frontHeight, setFrontHeight] = useState(0);
  const [view, setView] = useState(state.view);
  const [nav, setNav] = useState<"forward" | "back">();
  if (state.view !== view) {
    setView(state.view);
    setNav(DEPTH[state.view] > DEPTH[view] ? "forward" : "back");
  }
  // Only grows, so a sheet's place outlasts it while it slides away.
  const [slots, setSlots] = useState(state.sheets.length);
  if (state.sheets.length > slots) setSlots(state.sheets.length);
  // Starts open so the panel's inset is in the server HTML; a phone gets the screen to itself.
  const [panelOpen, setPanelOpen] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isBottomSheetLayout()) setPanelOpen(false);
  }, []);

  const load = (id: string) => {
    const next = SCENARIOS.find((s) => s.id === id)!;
    dispatch({ type: "load", state: next.state() });
    setScenario(id);
    setAim(next.aim ?? null);
    setUnreadable(false);
  };

  const scan = () => {
    const label = shelfLabels.find((l) => l.id === aim);
    setUnreadable(label?.readable === false);
    if (label?.readable === false || !aim) return;
    dispatch({ type: "scan", code: label?.code ?? aim });
  };

  const covered = state.sheets.length > 0 || state.dialog !== null;

  return (
    <PutawayContext.Provider value={{ state, dispatch }}>
      <main
        className={pageStyle}
        {...{ [PANEL_RESERVED_ATTR]: panelOpen || undefined }}
      >
        <div className={canvasStyle}>
          <section
            aria-label="gStore handheld"
            className={cx(
              gstoreTheme,
              css({
                display: "flex",
                flexDirection: "column",
                flexShrink: 0,
                width: "360px",
                height: "640px",
                overflow: "hidden",
                // The device's own corner, not the site's.
                borderRadius: "token(radii.xl)",
                outline: "1px solid",
                outlineColor: "border.imageOutline",
                backgroundColor: "var(--gs-screen)",
                color: "var(--gs-ink)",
              }),
            )}
          >
            <StatusBar />
            <div
              className={css({
                position: "relative",
                display: "flex",
                flex: "1 0 0",
                minHeight: 0,
                overflow: "hidden",
              })}
              style={
                { "--gs-front-height": `${frontHeight}px` } as CSSProperties
              }
            >
              {/* Each screen and sheet keeps its own copy of the state, so one leaving shows what it showed. */}
              <div
                className={screensStyle}
                data-nav={nav}
                inert={covered}
                aria-hidden={covered || undefined}
              >
                {VIEWS.map((name) => {
                  const Screen = SCREENS[name];
                  return (
                    <Presence key={name}>
                      {state.view === name && (
                        <ScreenSlot key={name}>
                          <PutawayContext.Provider value={{ state, dispatch }}>
                            <Screen />
                          </PutawayContext.Provider>
                        </ScreenSlot>
                      )}
                    </Presence>
                  );
                })}
              </div>
              {Array.from({ length: slots }, (_, index) => {
                const sheet = state.sheets[index];
                return (
                  <Presence key={index}>
                    {sheet && (
                      <Layer
                        key={sheet.name}
                        kind="sheet"
                        live={!state.dialog && index === state.sheets.length - 1}
                        onClose={() => dispatch({ type: "closeSheet" })}
                      >
                        <PutawayContext.Provider value={{ state, dispatch }}>
                          <SheetStack.Provider
                            value={{
                              depth: state.sheets.length - 1 - index,
                              onFrontHeight: setFrontHeight,
                            }}
                          >
                            <SheetLayer sheet={sheet} />
                          </SheetStack.Provider>
                        </PutawayContext.Provider>
                      </Layer>
                    )}
                  </Presence>
                );
              })}
              <Presence>
                {state.dialog && (
                  <Layer key={state.dialog.name} kind="dialog" live onClose={() => dispatch({ type: "closeDialog" })}>
                    <DialogLayer dialog={state.dialog} />
                  </Layer>
                )}
              </Presence>
            </div>
            <NavBar />
          </section>
        </div>
        {panelOpen ? (
          <Scanner
            aim={aim}
            onAim={(id) => {
              setAim(id);
              setUnreadable(false);
            }}
            onScan={scan}
            unreadable={unreadable}
            scenario={scenario}
            onScenario={load}
            onRestart={() => load(scenario)}
            onDismiss={() => setPanelOpen(false)}
          />
        ) : (
          <Button
            variant="icon"
            aria-label="Handheld scanner"
            className={triggerStyle}
            onClick={() => setPanelOpen(true)}
          >
            <PropertiesPanel.DockIcon />
            <Button.Tooltip>
              <Tooltip.Text>Handheld scanner</Tooltip.Text>
            </Button.Tooltip>
          </Button>
        )}
      </main>
    </PutawayContext.Provider>
  );
}
