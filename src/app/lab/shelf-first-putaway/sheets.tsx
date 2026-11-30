"use client";

import { Fragment, useState, type ReactNode } from "react";
import { css, cx } from "../../../../styled-system/css";
import { Presence, useClosing } from "@/components/presence";
import { CARTONS, PRODUCT, ago } from "./data";
import BarcodeIcon from "./icons/barcode-red.svg";
import CheckCircleIcon from "./icons/check-circle.svg";
import ChevronDownIcon from "./icons/chevron-down.svg";
import ChevronUpLightIcon from "./icons/chevron-up-light.svg";
import CloseIcon from "./icons/close.svg";
import ComponentIcon from "./icons/component.svg";
import ExclamationCircleIcon from "./icons/exclamation-circle.svg";
import FlagRedIcon from "./icons/flag-red.svg";
import FlagIcon from "./icons/flag.svg";
import PackageOpenIcon from "./icons/package-open.svg";
import PackageIcon from "./icons/package.svg";
import ResetIcon from "./icons/reset.svg";
import {
  Button,
  Divider,
  FloatingBar,
  HoldingNote,
  ItemSummary,
  ProgressRing,
  SheetHandle,
  Specs,
  UnitsChip,
  UnitsCount,
  cardStyle,
  chip,
  iconStyle,
  row,
  rowRaw,
  text,
  upcLine,
} from "./parts";
import { PickShelfSheet } from "./pick-shelf";
import {
  cartonIssueCount,
  cartonProgress,
  cartonShelves,
  issueCount,
  itemShelves,
  shelfCount,
  shelfItems,
  shelvedByShelf,
  totals,
  type ItemIssueKind,
  type Sheet as SheetSpec,
} from "./putaway";
import { IssuesChip, Prompt } from "./screens";
import { UpcLabelArt } from "./barcodes";
import { CompleteSlider } from "./complete-slider";
import { SheetFrame } from "./sheet-frame";
import { usePutaway } from "./store";

export const ISSUE_LABEL: Record<ItemIssueKind, string> = {
  boxDamage: "Box damage",
  itemDamage: "Item damage",
  itemShortage: "Item shortage",
  shelfFull: "Shelf full",
};

type Tone = "none" | "green" | "red";

interface SheetProps {
  tone?: Tone;
  icon?: ReactNode;
  eyebrow?: string;
  title: string;
  titleTone?: "ink" | "green" | "red";
  floating?: ReactNode;
  children: ReactNode;
}

function Sheet({ tone = "none", icon, eyebrow, title, titleTone = "ink", floating, children }: SheetProps) {
  const { dispatch } = usePutaway();
  return (
    <SheetFrame label={title} tone={tone}>
      <div
        className={css({
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          flexShrink: 0,
          padding: "0 16px 12px",
          touchAction: "none",
        })}
        style={
          tone === "none"
            ? undefined
            : {
                backgroundImage: `linear-gradient(to top, var(--gs-${tone}-clear), var(--gs-${tone}-wash))`,
              }
        }
      >
        <SheetHandle onClose={() => dispatch({ type: "closeSheet" })} />
        {eyebrow && (
          <p className={row}>
            {icon}
            <span className={text({ tone: tone === "none" ? "muted" : "soft" })}>{eyebrow}</span>
          </p>
        )}
        <h2 className={cx(text({ size: "lg", tone: titleTone }), css({ paddingInlineStart: "24px" }))}>{title}</h2>
      </div>
      <div
        className={css({
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          minHeight: 0,
          overflowY: "auto",
          scrollbarWidth: "none",
          padding: "12px 16px 20px",
          "& > *": { flexShrink: 0 },
        })}
        style={floating ? { paddingBottom: 84 } : undefined}
      >
        {children}
      </div>
      {floating && <FloatingBar>{floating}</FloatingBar>}
    </SheetFrame>
  );
}

function SheetAction({
  icon,
  tone = "dark",
  onClick,
  children,
}: {
  icon: ReactNode;
  tone?: "dark" | "red";
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button className={css(chip.raw({ size: "md", tone, icon: true }), { fontWeight: 600 })} onClick={onClick}>
      {icon}
      {children}
    </Button>
  );
}

function TroublePill({ onClick }: { onClick: () => void }) {
  return (
    <Button
      className={cx(chip({ size: "md", tone: "red", icon: true }), css({ alignSelf: "center" }))}
      style={{ paddingInlineStart: 6 }}
      onClick={onClick}
    >
      <BarcodeIcon aria-hidden className={iconStyle} />
      Trouble scanning item?
    </Button>
  );
}

const innerCard = cx(cardStyle, css({ gap: "12px", padding: "12px 12px 6px" }));

const listCard = cx(cardStyle, css({ gap: "8px", padding: "12px" }));

const stack = css({ display: "flex", flexDirection: "column", gap: "8px" });

const subheading = text({ size: "md", weight: "bold", tone: "ink" });

const unitsLabel = (count: number) => `${count} ${count === 1 ? "unit" : "units"}`;

/** The open carton's units of an item, a row per shelf, each opening the sheet that takes them off it. */
function UnitsList({ upc, title }: { upc: string; title: string }) {
  const { state, dispatch } = usePutaway();
  const shelves = shelvedByShelf(state, upc);
  if (!shelves.length) return null;
  return (
    <section className={stack}>
      <h3 className={subheading}>{title}</h3>
      <div className={listCard}>
        <p className={row}>
          <PackageOpenIcon aria-hidden className={iconStyle} />
          <span className={text()}>
            Carton {state.carton + 1} • {CARTONS[state.carton].code}
          </span>
        </p>
        {shelves.map(({ shelf, count, time }) => (
          <Fragment key={shelf}>
            <Divider tone="inner" />
            <div className={css(rowRaw, { gap: "8px", height: "40px" })}>
              <div className={css({ display: "flex", flex: "1 0 0", flexDirection: "column", minWidth: 0 })}>
                <p className={row}>
                  <span className={text()}>Shelf</span>
                  <span className={text({ weight: "semibold", tone: "strong", truncate: true })}>{shelf}</span>
                </p>
                <p className={text()}>{ago(time)}</p>
              </div>
              <UnitsChip
                label={`Shelf ${shelf}`}
                count={count}
                onClick={() => dispatch({ type: "openSheet", sheet: { name: "remove", upc, shelf } })}
              />
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}

function DetailsSheet({ putaway }: { putaway: number }) {
  const { state, dispatch } = usePutaway();
  const moved = state.putaways.find((p) => p.id === putaway);
  if (!moved) return null;
  const product = PRODUCT[moved.upc];
  return (
    <Sheet
      tone="green"
      icon={<CheckCircleIcon aria-hidden className={iconStyle} />}
      eyebrow={upcLine(product)}
      title={`Item added to shelf ${moved.shelf}`}
      titleTone="green"
      floating={
        <>
          <SheetAction icon={<ResetIcon aria-hidden className={iconStyle} />} onClick={() => dispatch({ type: "undo", putaway })}>
            Undo put-away
          </SheetAction>
          <SheetAction
            icon={<FlagIcon aria-hidden className={iconStyle} />}
            onClick={() => dispatch({ type: "openSheet", sheet: { name: "report", upc: moved.upc, putaway } })}
          >
            Undo and report...
          </SheetAction>
        </>
      }
    >
      <Specs product={product} />
      <UnitsList upc={moved.upc} title="Units put away" />
    </Sheet>
  );
}

function OverageSheet({ upc }: { upc: string }) {
  const { dispatch } = usePutaway();
  const product = PRODUCT[upc];
  return (
    <Sheet
      tone="red"
      icon={<ExclamationCircleIcon aria-hidden className={iconStyle} />}
      eyebrow={upcLine(product)}
      title="Item not found in Receiving"
      titleTone="red"
      floating={
        <>
          <SheetAction
            tone="red"
            icon={<FlagRedIcon aria-hidden className={iconStyle} />}
            onClick={() => dispatch({ type: "reportOverage", upc })}
          >
            Report overage
          </SheetAction>
          <SheetAction icon={<CloseIcon aria-hidden className={iconStyle} />} onClick={() => dispatch({ type: "dismissResult" })}>
            Dismiss
          </SheetAction>
        </>
      }
    >
      <div className={stack}>
        <Specs product={product} />
        <HoldingNote />
      </div>
      <UnitsList upc={upc} title="Recent units put away" />
    </Sheet>
  );
}

function ItemSheet({ upc }: { upc: string }) {
  const product = PRODUCT[upc];
  return (
    <Sheet icon={<ComponentIcon aria-hidden className={iconStyle} />} eyebrow={upcLine(product)} title="Scan item to put away">
      <Specs product={product} />
      <UnitsList upc={upc} title="Units put away" />
    </Sheet>
  );
}

function ReportSheet({ upc, putaway }: { upc: string; putaway?: number }) {
  const { dispatch } = usePutaway();
  const product = PRODUCT[upc];
  const kinds: ItemIssueKind[] = ["boxDamage", "itemDamage", "shelfFull"];
  const report = (kind: ItemIssueKind) =>
    dispatch(putaway === undefined ? { type: "reportItem", upc, kind } : { type: "undoAndReport", putaway, kind });
  return (
    <Sheet icon={<ComponentIcon aria-hidden className={iconStyle} />} eyebrow={upcLine(product)} title="Report item issues">
      <div className={innerCard}>
        <ItemSummary product={product} />
      </div>
      <div className={stack}>
        <div className={listCard}>
          {kinds.map((kind, index) => (
            <Fragment key={kind}>
              {index > 0 && <Divider tone="inner" />}
              <Button
                className={cx(
                  text({ weight: "semibold", tone: "strong" }),
                  css({ display: "flex", alignItems: "center", height: "28px", textAlign: "start" }),
                )}
                onClick={() => report(kind)}
              >
                {ISSUE_LABEL[kind]}
              </Button>
            </Fragment>
          ))}
        </div>
        <HoldingNote />
      </div>
    </Sheet>
  );
}

// Compose's AnimatedVisibility in a column: it fades in as it grows, and fades as it shrinks.
const expandStyle = css({
  display: "grid",
  gridTemplateRows: "1fr",
  transition: "grid-template-rows 300ms var(--gs-ease-standard), opacity 300ms var(--gs-ease-standard)",
  _starting: { gridTemplateRows: "0fr", opacity: 0 },
  "[data-closing] > &": { gridTemplateRows: "0fr", opacity: 0 },
});

function Expand({ children }: { children: ReactNode }) {
  const closing = useClosing();
  return (
    <div className={expandStyle} inert={closing} aria-hidden={closing || undefined}>
      <div className={css({ display: "flex", flexDirection: "column", minHeight: 0, overflow: "hidden" })}>{children}</div>
    </div>
  );
}

const putAwayColumn = css(rowRaw, { justifyContent: "flex-end", width: "104px", flexShrink: 0 });

const tableRow = css(rowRaw, { gap: "8px", height: "40px", borderTop: "1px solid var(--gs-border-inner)" });

/** An item's shelves with the units each needs and has. */
function ItemTable({ upc, units }: { upc: string; units: number }) {
  const { state, dispatch } = usePutaway();
  const shelves = itemShelves(state, upc);
  const shelved = shelves.reduce((sum, { putAway }) => sum + putAway, 0);
  const column = css({ flex: "1 0 0", minWidth: 0 });
  return (
    <div className={innerCard}>
      <ItemSummary product={PRODUCT[upc]} inline />
      <div className={css({ display: "flex", flexDirection: "column" })}>
        <div className={css(rowRaw, { gap: "8px", height: "32px" })}>
          <span className={cx(text(), column)}>Shelf</span>
          <span className={cx(text(), column)}>Required</span>
          <span className={putAwayColumn}>
            <span className={text()}>Put away</span>
            <span className={text({ weight: "semibold", tone: "ink", numeric: true })}>
              {shelved}/{units}
            </span>
            <ProgressRing size="sm" value={shelved} total={units} />
          </span>
        </div>
        {shelves.map(({ shelf, required, putAway }) => (
          <div key={shelf} className={tableRow}>
            <span className={cx(text({ weight: "semibold", tone: "strong", truncate: true }), column)}>{shelf}</span>
            <span className={cx(text({ weight: "semibold", tone: "ink", numeric: true }), column)}>{unitsLabel(required)}</span>
            <span className={putAwayColumn}>
              <UnitsChip
                label={`Shelf ${shelf}`}
                count={putAway}
                onClick={() => dispatch({ type: "openSheet", sheet: { name: "remove", upc, shelf } })}
              />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Figure({ label, value }: { label: string; value: number }) {
  return (
    <p className={css(rowRaw, { flex: "1 0 0" })}>
      <span className={text()}>{label}</span>
      <span className={text({ weight: "semibold", tone: "ink", numeric: true })}>{value}</span>
    </p>
  );
}

/** A shelf's items from the open carton, folded away until its heading is tapped. */
function ShelfGroup({ shelf, open, onToggle }: { shelf: string; open: boolean; onToggle: () => void }) {
  const { state } = usePutaway();
  const Chevron = open ? ChevronUpLightIcon : ChevronDownIcon;
  return (
    <section className={css({ display: "flex", flexDirection: "column" })}>
      <h3>
        <Button
          aria-expanded={open}
          onClick={onToggle}
          className={css(rowRaw, { justifyContent: "space-between", width: "100%", height: "28px" })}
        >
          <span className={text({ size: "md", weight: "bold", tone: "ink" })}>Shelf {shelf}</span>
          <span className={css({ display: "flex", alignItems: "center", justifyContent: "center", width: "28px", height: "28px" })}>
            <Chevron aria-hidden className={iconStyle} />
          </span>
        </Button>
      </h3>
      <Presence>
        {open && (
          <Expand>
            <div className={css({ display: "flex", flexDirection: "column", gap: "12px", paddingTop: "4px" })}>
              {shelfItems(state, shelf).map((upc) => {
                const required = CARTONS[state.carton].lines.find((line) => line.upc === upc)?.plan[shelf] ?? 0;
                const putAway = shelfCount(state, state.carton, upc, shelf);
                return (
                  <div key={upc} className={innerCard}>
                    <ItemSummary product={PRODUCT[upc]} inline />
                    <div className={css(rowRaw, { gap: "8px", height: "32px", borderTop: "1px solid var(--gs-border-inner)" })}>
                      <Figure label="Required" value={required} />
                      <Figure label="Put away" value={putAway} />
                      <ProgressRing size="sm" value={putAway} total={required} />
                    </div>
                  </div>
                );
              })}
            </div>
          </Expand>
        )}
      </Presence>
    </section>
  );
}

function ReviewSheet() {
  const { state } = usePutaway();
  const [group, setGroup] = useState<"items" | "shelf">("items");
  const shelves = cartonShelves(state);
  const [open, setOpen] = useState(() => new Set(shelves.slice(0, 1)));
  const { putAway, total } = cartonProgress(state, state.carton);
  const issues = cartonIssueCount(state, state.carton);
  const toggle = (shelf: string) =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(shelf)) next.add(shelf);
      return next;
    });
  return (
    <Sheet
      icon={<PackageOpenIcon aria-hidden className={iconStyle} />}
      eyebrow={`Carton ${state.carton + 1} • ${CARTONS[state.carton].code}`}
      title={`${putAway}/${total} items put away`}
    >
      <div className={css({ display: "flex", flexDirection: "column", gap: "12px" })}>
        <div className={css({ display: "flex", flexShrink: 0, gap: "8px" })}>
          {(["items", "shelf"] as const).map((option) => (
            <Button
              key={option}
              aria-pressed={group === option}
              className={css(chip.raw({ tone: group === option ? "light" : "dark" }), { minWidth: "60px" })}
              onClick={() => setGroup(option)}
            >
              {option === "items" ? "Group by items" : "Group by shelf"}
            </Button>
          ))}
          {issues > 0 && <IssuesChip count={issues} />}
        </div>
        {group === "items" ? (
          CARTONS[state.carton].lines.map((line) => <ItemTable key={line.upc} upc={line.upc} units={line.units} />)
        ) : (
          <div className={css({ display: "flex", flexDirection: "column", gap: "16px" })}>
            {shelves.map((shelf) => (
              <ShelfGroup key={shelf} shelf={shelf} open={open.has(shelf)} onToggle={() => toggle(shelf)} />
            ))}
          </div>
        )}
      </div>
    </Sheet>
  );
}

function CountRow({ label, value, count }: { label: string; value?: string; count: number }) {
  return (
    <div
      className={css(rowRaw, {
        gap: "8px",
        height: "36px",
        width: "100%",
        borderTop: "1px solid var(--gs-border-inner)",
      })}
    >
      {value ? (
        <p className={cx(row, css({ flex: "1 0 0", minWidth: 0 }))}>
          <span className={text()}>{label}</span>
          <span className={cx(text({ weight: "semibold", tone: "strong", truncate: true }), css({ flex: "1 0 0" }))}>{value}</span>
        </p>
      ) : (
        <p className={cx(text({ truncate: true }), css({ flex: "1 0 0" }))}>{label}</p>
      )}
      <UnitsCount count={count} />
    </div>
  );
}

function RemoveSheet({ upc, shelf }: { upc: string; shelf: string }) {
  const { state, dispatch } = usePutaway();
  const product = PRODUCT[upc];
  return (
    <Sheet icon={<ComponentIcon aria-hidden className={iconStyle} />} eyebrow={upcLine(product)} title={`Shelf ${shelf}`}>
      <div className={cx(innerCard, css({ gap: "16px" }))}>
        <ItemSummary product={product} />
        <CountRow label="Shelf" value={shelf} count={shelfCount(state, state.carton, upc, shelf)} />
      </div>
      <Prompt inSheet title="Scan item to remove" hint="Scan the barcode of the item to be removed">
        <UpcLabelArt code="199780415224" laser />
      </Prompt>
      <TroublePill onClick={() => dispatch({ type: "removeUnit", upc, shelf })} />
    </Sheet>
  );
}

function CompleteSheet() {
  const { state, dispatch } = usePutaway();
  const { cartonsDone, cartons, putAway, units } = totals(state);
  const issues = issueCount(state);
  return (
    <SheetFrame label="Mark this task complete?">
      <div
        className={css({
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          padding: "0 16px 12px",
          touchAction: "none",
        })}
      >
        <SheetHandle onClose={() => dispatch({ type: "closeSheet" })} />
        <h2 className={text({ size: "md", tone: "strong" })}>Mark this task complete?</h2>
        <p className={row}>
          <PackageIcon aria-hidden className={iconStyle} />
          <span className={text()}>
            {cartonsDone} of {cartons} cartons • {putAway} of {units} items put away
          </span>
        </p>
        {issues > 0 && (
          <p className={row}>
            <ExclamationCircleIcon aria-hidden className={iconStyle} />
            <span className={text()}>
              {issues} {issues === 1 ? "issue" : "issues"} reported
            </span>
          </p>
        )}
      </div>
      <div className={css({ padding: "12px 16px 20px" })}>
        <CompleteSlider onComplete={() => dispatch({ type: "complete" })} />
      </div>
    </SheetFrame>
  );
}

export function SheetLayer({ sheet }: { sheet: SheetSpec }) {
  switch (sheet.name) {
    case "details":
      return <DetailsSheet putaway={sheet.putaway} />;
    case "overage":
      return <OverageSheet upc={sheet.upc} />;
    case "item":
      return <ItemSheet upc={sheet.upc} />;
    case "report":
      return <ReportSheet upc={sheet.upc} putaway={sheet.putaway} />;
    case "review":
      return <ReviewSheet />;
    case "remove":
      return <RemoveSheet upc={sheet.upc} shelf={sheet.shelf} />;
    case "pickShelf":
      return <PickShelfSheet />;
    case "complete":
      return <CompleteSheet />;
  }
}
