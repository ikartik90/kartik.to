"use client";

import { useState, type ReactNode } from "react";
import { css, cx } from "../../../../styled-system/css";
import { Presence, useClosing } from "@/components/presence";
import { UpcLabelArt } from "./barcodes";
import { Carousel } from "./carousel";
import { useCollapsingTitle } from "./collapsing-title";
import { useElapsed } from "./elapsed";
import { CARTONS, OTHER_TASK, PRODUCT, SHELF, TASK } from "./data";
import ArrowLeftIcon from "./icons/arrow-left.svg";
import BarcodeIcon from "./icons/barcode-red.svg";
import CalendarIcon from "./icons/calendar.svg";
import CheckCircleIcon from "./icons/check-circle.svg";
import ChevronRightIcon from "./icons/chevron-right.svg";
import ChevronUpIcon from "./icons/chevron-up.svg";
import CircleDotMutedIcon from "./icons/circle-dot-muted.svg";
import CloseIcon from "./icons/close.svg";
import ComponentIcon from "./icons/component.svg";
import CrossCircleDarkIcon from "./icons/cross-circle-dark.svg";
import CrossCircleYellowIcon from "./icons/cross-circle-yellow.svg";
import ExclamationCircleDarkIcon from "./icons/exclamation-circle-dark.svg";
import ExclamationCircleIcon from "./icons/exclamation-circle.svg";
import FirewallIcon from "./icons/firewall.svg";
import FlagOnRedIcon from "./icons/flag-on-red.svg";
import FlagIcon from "./icons/flag.svg";
import InfoIcon from "./icons/info.svg";
import BellIcon from "./icons/notification-bell.svg";
import PackageOpenIcon from "./icons/package-open.svg";
import PackageIcon from "./icons/package.svg";
import PauseIcon from "./icons/pause.svg";
import ResetIcon from "./icons/reset.svg";
import SearchIcon from "./icons/search.svg";
import {
  Badge,
  Button,
  Divider,
  ProgressRing,
  Specs,
  chip,
  iconStyle,
  roundButton,
  row,
  text,
  upcLine,
} from "./parts";
import {
  allCartonsDone,
  cartonIssueCount,
  cartonProgress,
  cartonShelves,
  cartonStatus,
  issueCount,
  itemShelves,
  shelfItems,
  type PutawayState,
  type Result,
  type Sheet as SheetSpec,
} from "./putaway";
import { ShelfMap } from "./shelf-map";
import { usePutaway } from "./store";

const screenStyle = css({
  display: "flex",
  flexDirection: "column",
  flex: "1 0 0",
  minWidth: 0,
  minHeight: 0,
  backgroundColor: "var(--gs-screen)",
});

const scrollStyle = css({ flex: "1 0 0", minHeight: 0, overflowY: "auto", scrollbarWidth: "none" });

const taskCardStyle = css({
  display: "flex",
  flexDirection: "column",
  width: "100%",
  textAlign: "start",
  backgroundColor: "var(--gs-bar)",
  border: "1px solid var(--gs-border)",
  borderRadius: "20px",
  _focusVisible: { outline: "2px solid var(--gs-ink-soft)", outlineOffset: "2px" },
});

/** The panel that rounds off under the header, shaded from the screen down to the bar. */
const shelfPanelRaw = css.raw({
  backgroundImage: "linear-gradient(to bottom, var(--gs-screen), var(--gs-bar))",
  border: "1px solid var(--gs-border)",
  borderTop: "none",
  borderRadius: "0 0 20px 20px",
});

const panelEdgeStyle = css({
  position: "sticky",
  bottom: 0,
  flexShrink: 0,
  height: "20px",
  marginTop: "-20px",
  border: "1px solid var(--gs-border)",
  borderTop: "none",
  borderRadius: "0 0 20px 20px",
  pointerEvents: "none",
});

const footerRaw = css.raw({
  display: "flex",
  flexShrink: 0,
  alignItems: "center",
  gap: "12px",
  height: "64px",
  paddingInline: "16px",
});

const footerStyle = css(footerRaw);

export function IssuesChip({ count }: { count: number }) {
  return (
    <span className={chip({ tone: "dark", icon: true })} style={{ paddingInlineEnd: 6 }}>
      <ExclamationCircleIcon aria-hidden className={iconStyle} />
      Issues
      <Badge count={count} />
    </span>
  );
}

function NotStartedChip() {
  return (
    <span className={chip({ tone: "light", icon: true })} style={{ color: "var(--gs-chip)" }}>
      <ExclamationCircleDarkIcon aria-hidden className={iconStyle} />
      Not started
    </span>
  );
}

function BackButton() {
  const { dispatch } = usePutaway();
  return (
    <Button aria-label="Back" onClick={() => dispatch({ type: "back" })} className={roundButton({ tone: "bar" })}>
      <ArrowLeftIcon aria-hidden className={iconStyle} />
    </Button>
  );
}

function TabBar() {
  const tabs = [
    { label: "Tasks", Icon: FirewallIcon, active: true },
    { label: "Search", Icon: SearchIcon, active: false },
    { label: "Alerts", Icon: BellIcon, active: false },
  ];
  return (
    <nav aria-label="gStore" className={css(footerRaw, { gap: 0, borderTop: "1px solid var(--gs-border)" })}>
      {tabs.map(({ label, Icon, active }, index) => (
        <span key={label} className={css({ display: "contents" })}>
          {index > 0 && <span aria-hidden className={css({ width: "1px", height: "24px", backgroundColor: "var(--gs-border-inner)" })} />}
          <span
            aria-current={active ? "page" : undefined}
            className={css({ display: "flex", flex: "1 0 0", flexDirection: "column", alignItems: "center", gap: "4px" })}
          >
            <Icon aria-hidden className={iconStyle} />
            <span className={css({ fontSize: "10px", lineHeight: "12px", fontWeight: 500 })} style={{ color: active ? "var(--gs-ink)" : "var(--gs-ink-muted)" }}>
              {label}
            </span>
          </span>
        </span>
      ))}
    </nav>
  );
}

export function TaskListScreen() {
  const { state, dispatch } = usePutaway();
  const issues = issueCount(state);
  const elapsed = useElapsed(state.startedAt);
  return (
    <div className={screenStyle}>
      <div className={cx(scrollStyle, css({ display: "flex", flexDirection: "column", gap: "12px", padding: "0 16px 20px" }))}>
        <h1 className={cx(text({ size: "xl", tone: "ink" }), css({ display: "flex", alignItems: "center", flexShrink: 0, height: "68px", marginBottom: "-12px" }))}>
          My tasks
        </h1>
        <div className={css({ display: "flex", gap: "8px" })}>
          <span className={css(chip.raw({ tone: "action" }), { minWidth: "60px", fontWeight: 500 })}>Open</span>
          <span className={css(chip.raw({ tone: "bar" }), { minWidth: "60px", fontWeight: 500 })}>Completed</span>
        </div>
        {!state.complete && (
          <Button className={taskCardStyle} onClick={() => dispatch({ type: "openTask" })}>
            <TaskCardTop due={TASK.due} title={TASK.title} />
            <Divider />
            <span className={css({ display: "flex", gap: "10px", padding: "12px" })}>
              {elapsed === null ? (
                <NotStartedChip />
              ) : (
                <span className={chip({ tone: "yellow", icon: true })}>
                  <CrossCircleDarkIcon aria-hidden className={iconStyle} />
                  In progress • {elapsed}
                </span>
              )}
              {issues > 0 && <IssuesChip count={issues} />}
            </span>
          </Button>
        )}
        <div className={taskCardStyle}>
          <TaskCardTop due={OTHER_TASK.due} title={OTHER_TASK.title} />
          <Divider />
          <span className={css({ display: "flex", gap: "10px", padding: "12px" })}>
            <NotStartedChip />
            <span className={chip({ tone: "dark", icon: true })}>
              <PackageIcon aria-hidden className={iconStyle} />
              {OTHER_TASK.summary}
            </span>
          </span>
        </div>
      </div>
      <TabBar />
    </div>
  );
}

function TaskCardTop({ due, title }: { due: string; title: string }) {
  return (
    <span className={css({ display: "flex", flexDirection: "column", gap: "8px", padding: "12px" })}>
      <span className={cx(row, css({ justifyContent: "space-between" }))}>
        <span className={row}>
          <CalendarIcon aria-hidden className={iconStyle} />
          <span className={text()}>{due}</span>
        </span>
        <ChevronRightIcon aria-hidden className={iconStyle} />
      </span>
      <span className={cx(text({ size: "md", weight: "semibold", tone: "strong" }), css({ textWrap: "balance" }))}>{title}</span>
    </span>
  );
}

const STATUS_ICON = { done: CheckCircleIcon, inProgress: PackageOpenIcon, notStarted: PackageIcon };

function CartonCard({ state, carton }: { state: PutawayState; carton: number }) {
  const { dispatch } = usePutaway();
  const status = cartonStatus(state, carton);
  const { putAway, total } = cartonProgress(state, carton);
  const issues = cartonIssueCount(state, carton);
  const Icon = STATUS_ICON[status];
  const progress =
    status === "notStarted" ? (
      <span className={text({ size: "md", weight: "semibold", tone: "strong" })}>{total} remaining</span>
    ) : (
      <span className={text({ size: "md", weight: "semibold", tone: status === "inProgress" ? "yellow" : issues ? "red" : "green" })}>
        {putAway}/{total} put away
      </span>
    );
  const body = (
    <>
      <span className={row}>
        <Icon aria-hidden className={iconStyle} />
        <span className={text()}>
          Carton {carton + 1} • {CARTONS[carton].code}
        </span>
      </span>
      <span className={cx(row, css({ justifyContent: "space-between", minHeight: "28px", paddingInlineStart: "24px" }))}>
        {progress}
        <span className={row}>
          {status === "inProgress" && <span className={chip({ tone: "dark" })}>In progress</span>}
          {status === "notStarted" && <span className={chip({ tone: "dark" })}>Not started</span>}
          <ChevronRightIcon aria-hidden className={iconStyle} />
        </span>
      </span>
    </>
  );
  const style = cx(taskCardStyle, css({ gap: "8px", padding: "12px" }));
  if (status === "done") return <div className={style}>{body}</div>;
  return (
    <Button className={style} onClick={() => dispatch({ type: "openCarton", carton, at: Date.now() })}>
      {body}
    </Button>
  );
}

export function TaskScreen() {
  const { state, dispatch } = usePutaway();
  const done = allCartonsDone(state);
  const elapsed = useElapsed(state.startedAt);
  const { scroller, heading, title } = useCollapsingTitle();
  return (
    <div className={screenStyle}>
      <div className={css({ display: "flex", flexShrink: 0, alignItems: "center", gap: "12px", height: "60px", padding: "12px 16px" })}>
        <BackButton />
        <p ref={title} aria-hidden className={cx(text({ size: "md", weight: "bold", tone: "ink", truncate: true }), css({ flex: "1 0 0", opacity: 0 }))}>
          {TASK.title}
        </p>
      </div>
      <div ref={scroller} className={cx(scrollStyle, css({ display: "flex", flexDirection: "column", borderRadius: "0 0 20px 20px" }))}>
        <h1 ref={heading} className={cx(text({ size: "xl", tone: "ink" }), css({ flexShrink: 0, margin: "4px 16px 12px", textWrap: "balance" }))}>
          {TASK.title}
        </h1>
        <div className={css(shelfPanelRaw, { display: "flex", flexGrow: 1, flexDirection: "column", gap: "16px", padding: "16px 16px 20px", borderBottom: "none" })}>
          {CARTONS.map((_, carton) => (
            <CartonCard key={carton} state={state} carton={carton} />
          ))}
        </div>
        {/* The panel's rounded edge holds at the bottom of the scroll box; the scroll box's own radius clips the cards to it. */}
        <div aria-hidden className={panelEdgeStyle} />
      </div>
      <div className={footerStyle}>
        {elapsed === null ? (
          <span className={cx(row, css({ flex: "1 0 0" }))}>
            <CircleDotMutedIcon aria-hidden className={iconStyle} />
            <span className={text()}>Not started</span>
          </span>
        ) : (
          <>
            <span className={cx(row, css({ flex: "1 0 0" }))}>
              <CrossCircleYellowIcon aria-hidden className={iconStyle} />
              <span className={css({ display: "flex", flexDirection: "column" })}>
                <span className={text()}>In progress</span>
                <span className={text({ weight: "bold", tone: "ink" })}>{elapsed}</span>
              </span>
            </span>
            <Button aria-label="Pause task" className={roundButton({ tone: "chip" })}>
              <PauseIcon aria-hidden className={iconStyle} />
            </Button>
          </>
        )}
        {done && (
          <Button className={chip({ size: "md", tone: "green" })} onClick={() => dispatch({ type: "openSheet", sheet: { name: "complete" } })}>
            Mark as complete
          </Button>
        )}
      </div>
    </div>
  );
}

const promptRaw = css.raw({
  display: "flex",
  flex: "1 0 0",
  flexDirection: "column",
  alignItems: "center",
  gap: "16px",
  width: "100%",
  paddingBlock: "80px",
  textAlign: "center",
});

/** What to scan next: a heading, the label to aim at, and a hint. In a sheet it sits under the sheet's own title. */
export function Prompt({ title, hint, inSheet = false, children }: { title: string; hint: string; inSheet?: boolean; children: ReactNode }) {
  const Heading = inSheet ? "h3" : "h1";
  return (
    <div className={css(promptRaw, inSheet && { flex: "none", paddingBlock: "20px" })}>
      <Heading className={inSheet ? text({ size: "md", weight: "bold", tone: "ink" }) : text({ size: "xl", tone: "ink" })}>{title}</Heading>
      {children}
      <p className={cx(text(), css({ textWrap: "balance" }))}>{hint}</p>
    </div>
  );
}

const stripRaw = css.raw({
  display: "flex",
  flexShrink: 0,
  alignItems: "center",
  gap: "8px",
  height: "64px",
  paddingInline: "16px",
});

const STRIP_ICON = { none: ComponentIcon, green: CheckCircleIcon, red: ExclamationCircleIcon };

/** The item under the cards: what to do with it, or what just happened to it. */
function Strip({ tone, upc, message, children }: { tone: "none" | "green" | "red"; upc: string; message: string; children: ReactNode }) {
  const Icon = STRIP_ICON[tone];
  const result = tone !== "none";
  return (
    <div
      role={result ? "status" : undefined}
      className={
        result
          ? css(stripRaw, { borderBottom: "1px solid", borderRadius: "0 0 20px 20px" })
          : css(stripRaw, shelfPanelRaw)
      }
      style={
        result
          ? {
              backgroundImage: `linear-gradient(to bottom, var(--gs-${tone}-clear), var(--gs-${tone}-wash))`,
              borderColor: `var(--gs-${tone}-wash)`,
            }
          : undefined
      }
    >
      <div className={css({ display: "flex", flex: "1 0 0", flexDirection: "column", minWidth: 0 })}>
        <p className={row}>
          <Icon aria-hidden className={iconStyle} />
          <span className={text({ tone: result ? "soft" : "muted", truncate: true })}>{upcLine(PRODUCT[upc])}</span>
        </p>
        <p className={cx(text({ weight: "bold", tone: result ? tone : "soft" }), css({ paddingInlineStart: "24px" }))}>{message}</p>
      </div>
      {children}
    </div>
  );
}

const panelStripStyle = css(shelfPanelRaw, {
  display: "flex",
  flexShrink: 0,
  alignItems: "center",
  justifyContent: "center",
  height: "64px",
});

function TroubleBar({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className={panelStripStyle}>
      <Button className={chip({ size: "md", tone: "red", icon: true })} style={{ paddingInlineStart: 6 }} onClick={onClick}>
        <BarcodeIcon aria-hidden className={iconStyle} />
        {label}
      </Button>
    </div>
  );
}

export function CartonBar() {
  const { state } = usePutaway();
  const { putAway, total } = cartonProgress(state, state.carton);
  return (
    <span className={cx(row, css({ flex: "1 0 0" }))}>
      <ProgressRing value={putAway} total={total} />
      <span className={css({ display: "flex", flexDirection: "column" })}>
        <span className={text()}>
          Carton {state.carton + 1} of {CARTONS.length}
        </span>
        <span className={text({ weight: "bold", tone: "ink" })}>
          {putAway}/{total} items put away
        </span>
      </span>
    </span>
  );
}

const throughStyle = css({
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateRows: "minmax(0, 1fr)",
});

// Compose's AnimatedContent: the old fades out over 90ms, then the new fades in from 92%, on FastOutSlowIn.
const stepStyle = css({
  gridArea: "1 / 1",
  display: "flex",
  flexDirection: "column",
  minWidth: 0,
  minHeight: 0,
  "[data-swapped] > :not([data-closing]) > &": {
    transition: "opacity 220ms var(--gs-ease-standard) 90ms, scale 220ms var(--gs-ease-standard) 90ms",
    _starting: { opacity: 0, scale: "0.92" },
  },
  "[data-swapped] > [data-closing] > &": {
    opacity: 0,
    transition: "opacity 90ms var(--gs-ease-standard)",
  },
});

function Step({ children }: { children: ReactNode }) {
  const closing = useClosing();
  return (
    <div className={stepStyle} inert={closing} aria-hidden={closing || undefined}>
      {children}
    </div>
  );
}

/** Swaps its content when `step` changes; what it opens with just shows. */
function FadeThrough({ step, className, children }: { step: string; className?: string; children: ReactNode }) {
  const [first] = useState(step);
  const [swapped, setSwapped] = useState(false);
  if (!swapped && step !== first) setSwapped(true);
  return (
    <div className={cx(throughStyle, className)} data-swapped={swapped || undefined}>
      <Presence>
        <Step key={step}>{children}</Step>
      </Presence>
    </div>
  );
}

const headerRowStyle = css({ display: "flex", alignItems: "center", gap: "12px" });

function PickTitle() {
  const { dispatch } = usePutaway();
  return (
    <div className={headerRowStyle}>
      <h1 className={cx(text({ size: "md", weight: "bold", tone: "ink", truncate: true }), css({ flex: "1 0 0" }))}>Pick a shelf</h1>
      <Button
        className={chip({ size: "md", tone: "red", icon: true })}
        style={{ paddingInlineStart: 6 }}
        onClick={() => dispatch({ type: "openSheet", sheet: { name: "pickShelf", reason: "unreadable" } })}
      >
        <BarcodeIcon aria-hidden className={iconStyle} />
        Trouble scanning?
      </Button>
    </div>
  );
}

function ShelfTitle({ shelf }: { shelf: string }) {
  const { dispatch } = usePutaway();
  return (
    <div className={headerRowStyle}>
      <div className={css({ display: "flex", flex: "1 0 0", flexDirection: "column", gap: "4px", minWidth: 0 })}>
        <p className={text()}>{SHELF[shelf].section}</p>
        <h1 className={text({ weight: "bold", tone: "ink" })}>{shelf}</h1>
      </div>
      <Button className={chip({ size: "md", tone: "bar" })} onClick={() => dispatch({ type: "changeShelf" })}>
        Change shelf
      </Button>
    </div>
  );
}

function MapView() {
  const { state } = usePutaway();
  return (
    <>
      <ShelfMap shelves={cartonShelves(state)} />
      <div className={panelStripStyle}>
        <p className={chip({ tone: "dark", icon: true })}>
          <InfoIcon aria-hidden className={iconStyle} />
          Scan a shelf to start put-away
        </p>
      </div>
    </>
  );
}

function ItemCard({ upc, shelf }: { upc: string; shelf: string }) {
  const { state } = usePutaway();
  const here = itemShelves(state, upc).find((entry) => entry.shelf === shelf);
  const putAway = here?.putAway ?? 0;
  const required = here?.required ?? 0;
  return (
    <Specs product={PRODUCT[upc]}>
      <p className={text()}>Units put away on this shelf</p>
      <span className={row}>
        <span className={text({ weight: "semibold", tone: "ink", numeric: true })}>
          {putAway}/{required}
        </span>
        <ProgressRing size="sm" value={putAway} total={required} />
      </span>
    </Specs>
  );
}

const resultKey = (result: Result | null) =>
  !result ? "" : result.kind === "moved" ? `moved-${result.putaway}` : `${result.kind}-${result.upc}`;

function ShelfView({ shelf }: { shelf: string }) {
  const { state, dispatch } = usePutaway();
  const { result } = state;
  const openSheet = (sheet: SheetSpec) => dispatch({ type: "openSheet", sheet });
  const items = shelfItems(state, shelf);
  const moved = result?.kind === "moved" ? state.putaways.find((p) => p.id === result.putaway) : undefined;
  const resultUpc = moved?.upc ?? (result && result.kind !== "moved" ? result.upc : undefined);

  const [index, setIndex] = useState(() => Math.max(0, items.indexOf(resultUpc ?? "")));
  const [seen, setSeen] = useState(resultKey(result));
  if (seen !== resultKey(result)) {
    setSeen(resultKey(result));
    if (resultUpc && items.includes(resultUpc)) setIndex(items.indexOf(resultUpc));
  }
  const current = items[Math.min(index, items.length - 1)];
  const showResult = resultUpc !== undefined && (current === resultUpc || !items.includes(resultUpc));

  let strip: ReactNode;
  if (showResult && moved) {
    strip = (
      <Strip tone="green" upc={moved.upc} message={`Item added to shelf ${moved.shelf}`}>
        <Button aria-label="Undo put-away" className={roundButton({ size: "sm", edge: "green" })} onClick={() => dispatch({ type: "undo", putaway: moved.id })}>
          <ResetIcon aria-hidden className={iconStyle} />
        </Button>
        <Button
          aria-label="Undo and report"
          className={roundButton({ size: "sm", edge: "green" })}
          onClick={() => openSheet({ name: "report", upc: moved.upc, putaway: moved.id })}
        >
          <FlagIcon aria-hidden className={iconStyle} />
        </Button>
        <Button aria-label="Show put-away details" className={roundButton({ size: "sm", edge: "green" })} onClick={() => openSheet({ name: "details", putaway: moved.id })}>
          <ChevronUpIcon aria-hidden className={iconStyle} />
        </Button>
      </Strip>
    );
  } else if (showResult && resultUpc) {
    strip = (
      <Strip tone="red" upc={resultUpc} message="Item not found in Receiving">
        <Button aria-label="Report overage" className={roundButton({ size: "sm", edge: "solidRed" })} onClick={() => dispatch({ type: "reportOverage", upc: resultUpc })}>
          <FlagOnRedIcon aria-hidden className={iconStyle} />
        </Button>
        <Button aria-label="Dismiss" className={roundButton({ size: "sm", edge: "red" })} onClick={() => dispatch({ type: "dismissResult" })}>
          <CloseIcon aria-hidden className={iconStyle} />
        </Button>
        <Button aria-label="Show item details" className={roundButton({ size: "sm", edge: "red" })} onClick={() => openSheet({ name: "overage", upc: resultUpc })}>
          <ChevronUpIcon aria-hidden className={iconStyle} />
        </Button>
      </Strip>
    );
  } else if (current) {
    strip = (
      <Strip tone="none" upc={current} message="Scan item to put away">
        <Button aria-label="Trouble scanning?" className={roundButton({ size: "sm", edge: "wash" })} onClick={() => dispatch({ type: "manualPutaway", upc: current })}>
          <BarcodeIcon aria-hidden className={iconStyle} />
        </Button>
        <Button aria-label="Report item issues" className={roundButton({ size: "sm", tone: "bar" })} onClick={() => openSheet({ name: "report", upc: current })}>
          <FlagIcon aria-hidden className={iconStyle} />
        </Button>
        <Button aria-label="Show item details" className={roundButton({ size: "sm", tone: "bar" })} onClick={() => openSheet({ name: "item", upc: current })}>
          <ChevronUpIcon aria-hidden className={iconStyle} />
        </Button>
      </Strip>
    );
  } else {
    strip = <TroubleBar label="Trouble scanning item?" onClick={() => openSheet({ name: "review" })} />;
  }

  return (
    <>
      <div className={css({ display: "flex", flex: "1 0 0", minHeight: 0, flexDirection: "column", justifyContent: "center", paddingBlock: "16px" })}>
        {items.length > 0 ? (
          <Carousel index={index} onIndex={setIndex}>
            {items.map((upc) => (
              <ItemCard key={upc} upc={upc} shelf={shelf} />
            ))}
          </Carousel>
        ) : (
          <div className={css({ display: "flex", flex: "1 0 0", paddingInline: "16px" })}>
            <Prompt title="Scan item to put away" hint="Scan the barcode of the item to be put away">
              <UpcLabelArt code="199780415224" laser />
            </Prompt>
          </div>
        )}
      </div>
      <FadeThrough step={showResult ? resultKey(result) : `item-${current ?? ""}`}>{strip}</FadeThrough>
    </>
  );
}

export function PutawayScreen() {
  const { state, dispatch } = usePutaway();
  const { shelf } = state;
  return (
    <div className={screenStyle}>
      <div className={css({ display: "flex", alignItems: "center", gap: "12px", height: "36px", flexShrink: 0, marginBlock: "12px", marginInline: "16px" })}>
        <BackButton />
        <FadeThrough step={shelf ?? ""} className={css({ flex: "1 0 0", minWidth: 0 })}>
          {shelf ? <ShelfTitle shelf={shelf} /> : <PickTitle />}
        </FadeThrough>
      </div>
      <FadeThrough step={shelf ?? ""} className={css({ flex: "1 0 0", minHeight: 0 })}>
        {shelf ? <ShelfView key={shelf} shelf={shelf} /> : <MapView />}
      </FadeThrough>
      <div className={footerStyle}>
        <CartonBar />
        <Button className={chip({ size: "md", tone: "action" })} onClick={() => dispatch({ type: "openSheet", sheet: { name: "review" } })}>
          Review items
        </Button>
      </div>
    </div>
  );
}
