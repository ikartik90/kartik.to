import { isValidUpc } from "./barcode";
import { CARTONS, SHELF } from "./data";

export type ItemIssueKind = "boxDamage" | "itemDamage" | "itemShortage" | "shelfFull";
export type IssueKind = ItemIssueKind | "overage" | "damagedLabel" | "unknownShelf";

export interface Putaway {
  id: number;
  carton: number;
  upc: string;
  shelf: string;
  /** Clock time for units shelved before the prototype opens; absent means just now. */
  time?: string;
}

export interface Issue {
  id: number;
  kind: IssueKind;
  units: number;
  carton?: number;
  upc?: string;
  shelf?: string;
}

export type Sheet =
  | { name: "details"; putaway: number }
  | { name: "overage"; upc: string }
  | { name: "report"; upc: string; putaway?: number }
  | { name: "item"; upc: string }
  | { name: "review" }
  | { name: "remove"; upc: string; shelf: string }
  | { name: "pickShelf"; reason: "unreadable" | "unknown" }
  | { name: "complete" };

export type Dialog =
  | { name: "unknownShelf"; code: string }
  | { name: "reportLabel"; shelf: string };

export type Result =
  | { kind: "moved"; putaway: number }
  | { kind: "overage"; upc: string };

export interface PutawayState {
  view: "tasks" | "task" | "putaway";
  carton: number;
  shelf: string | null;
  result: Result | null;
  sheets: Sheet[];
  dialog: Dialog | null;
  putaways: Putaway[];
  issues: Issue[];
  nextId: number;
  /** When the first carton was picked, in ms since the epoch. */
  startedAt: number | null;
  complete: boolean;
}

export type Action =
  | { type: "openTask" }
  | { type: "openCarton"; carton: number; at: number }
  | { type: "back" }
  | { type: "scan"; code: string }
  | { type: "changeShelf" }
  | { type: "dismissResult" }
  | { type: "undo"; putaway: number }
  | { type: "undoAndReport"; putaway: number; kind: ItemIssueKind }
  | { type: "reportOverage"; upc: string }
  | { type: "reportItem"; upc: string; kind: ItemIssueKind }
  | { type: "setIssueUnits"; upc: string; kind: ItemIssueKind; units: number }
  | { type: "manualPutaway"; upc: string }
  | { type: "removeUnit"; upc: string; shelf: string }
  | { type: "openSheet"; sheet: Sheet }
  | { type: "closeSheet" }
  | { type: "pickShelf"; code: string }
  | { type: "unknownShelf"; report: boolean }
  | { type: "reportLabel" }
  | { type: "closeDialog" }
  | { type: "complete" }
  | { type: "load"; state: PutawayState };

const SHELF_CODE = /^[A-Z]-\d{3}-[A-Z]$/;

const ITEM_ISSUES: IssueKind[] = ["boxDamage", "itemDamage", "itemShortage", "shelfFull"];

const cartonLine = (carton: number, upc: string) => CARTONS[carton].lines.find((line) => line.upc === upc);

const lineUnits = (carton: number, upc: string) => cartonLine(carton, upc)?.units ?? 0;

const planned = (carton: number, upc: string, shelf: string) => cartonLine(carton, upc)?.plan[shelf] ?? 0;

const shelvedUnits = (state: PutawayState, carton: number, upc: string) =>
  state.putaways.filter((p) => p.carton === carton && p.upc === upc).length;

export const shelfCount = (state: PutawayState, carton: number, upc: string, shelf: string) =>
  state.putaways.filter((p) => p.carton === carton && p.upc === upc && p.shelf === shelf).length;

const shelfRoom = (state: PutawayState, carton: number, upc: string, shelf: string) =>
  planned(carton, upc, shelf) - shelfCount(state, carton, upc, shelf);

/** The current carton's items a shelf is planned for or already holds, in the carton's order. */
export const shelfItems = (state: PutawayState, shelf: string) =>
  CARTONS[state.carton].lines
    .map((line) => line.upc)
    .filter((upc) => planned(state.carton, upc, shelf) > 0 || shelfCount(state, state.carton, upc, shelf) > 0);

const heldShelves = (state: PutawayState, upc?: string) => [
  ...new Set(state.putaways.filter((p) => p.carton === state.carton && (!upc || p.upc === upc)).map((p) => p.shelf)),
];

/** An item's planned shelves, then any other shelf its units went onto. */
export function itemShelves(state: PutawayState, upc: string) {
  const plan = Object.keys(cartonLine(state.carton, upc)?.plan ?? {});
  const extra = heldShelves(state, upc).filter((shelf) => !plan.includes(shelf));
  return [...plan, ...extra].map((shelf) => ({
    shelf,
    required: planned(state.carton, upc, shelf),
    putAway: shelfCount(state, state.carton, upc, shelf),
  }));
}

/** Every shelf the current carton is planned for or has units on, the current shelf first. */
export function cartonShelves(state: PutawayState) {
  const plan = CARTONS[state.carton].lines.flatMap((line) => Object.keys(line.plan));
  const shelves = [...new Set([...plan, ...heldShelves(state)])].sort((a, b) => a.localeCompare(b));
  return state.shelf && shelves.includes(state.shelf)
    ? [state.shelf, ...shelves.filter((shelf) => shelf !== state.shelf)]
    : shelves;
}

/** An item's units on each shelf, with the latest one's time; no time means one went on just now. */
export function shelvedByShelf(state: PutawayState, upc: string) {
  const groups = new Map<string, { count: number; time: string | undefined }>();
  for (const p of state.putaways) {
    if (p.carton !== state.carton || p.upc !== upc) continue;
    groups.set(p.shelf, { count: (groups.get(p.shelf)?.count ?? 0) + 1, time: p.time });
  }
  return [...groups].map(([shelf, group]) => ({ shelf, ...group }));
}

export const issueUnits = (state: PutawayState, carton: number, upc: string, kind?: IssueKind) =>
  state.issues
    .filter(
      (issue) =>
        issue.carton === carton &&
        issue.upc === upc &&
        (kind ? issue.kind === kind : ITEM_ISSUES.includes(issue.kind)),
    )
    .reduce((sum, issue) => sum + issue.units, 0);

export const pendingUnits = (state: PutawayState, carton: number, upc: string) =>
  lineUnits(carton, upc) - shelvedUnits(state, carton, upc) - issueUnits(state, carton, upc);

export const cartonProgress = (state: PutawayState, carton: number) => ({
  putAway: state.putaways.filter((p) => p.carton === carton).length,
  total: CARTONS[carton].lines.reduce((sum, line) => sum + line.units, 0),
});

const cartonPending = (state: PutawayState, carton: number) =>
  CARTONS[carton].lines.reduce((sum, line) => sum + pendingUnits(state, carton, line.upc), 0);

export const cartonIssueCount = (state: PutawayState, carton: number) =>
  state.issues.filter((issue) => issue.carton === carton).reduce((sum, issue) => sum + issue.units, 0);

export function cartonStatus(state: PutawayState, carton: number) {
  if (cartonPending(state, carton) === 0) return "done";
  const started =
    state.putaways.some((p) => p.carton === carton) || state.issues.some((issue) => issue.carton === carton);
  return started ? "inProgress" : "notStarted";
}

export const issueCount = (state: PutawayState) =>
  state.issues.reduce((sum, issue) => sum + issue.units, 0);

export const allCartonsDone = (state: PutawayState) =>
  CARTONS.every((_, carton) => cartonPending(state, carton) === 0);

export const totals = (state: PutawayState) => ({
  cartonsDone: CARTONS.filter((_, carton) => cartonStatus(state, carton) === "done").length,
  cartons: CARTONS.length,
  putAway: state.putaways.length,
  units: CARTONS.reduce((sum, _, carton) => sum + cartonProgress(state, carton).total, 0),
});

const withIssue = (state: PutawayState, issue: Omit<Issue, "id">): PutawayState => ({
  ...state,
  issues: [...state.issues, { ...issue, id: state.nextId }],
  nextId: state.nextId + 1,
});

// A shelf takes only the units planned for it; a scan past that is an overage.
function putAway(state: PutawayState, upc: string): PutawayState {
  const { shelf, carton } = state;
  if (!shelf) return state;
  if (pendingUnits(state, carton, upc) <= 0 || shelfRoom(state, carton, upc, shelf) <= 0)
    return { ...state, sheets: [], result: { kind: "overage", upc } };
  const id = state.nextId;
  return {
    ...state,
    sheets: [],
    putaways: [...state.putaways, { id, carton, upc, shelf }],
    result: { kind: "moved", putaway: id },
    nextId: id + 1,
  };
}

function removePutaway(state: PutawayState, id: number): PutawayState {
  return {
    ...state,
    putaways: state.putaways.filter((p) => p.id !== id),
    result: state.result?.kind === "moved" && state.result.putaway === id ? null : state.result,
  };
}

function removeUnit(state: PutawayState, upc: string, shelf: string): PutawayState {
  const match = state.putaways.findLast((p) => p.carton === state.carton && p.upc === upc && p.shelf === shelf);
  if (!match) return state;
  const next = removePutaway(state, match.id);
  const left = next.putaways.some((p) => p.carton === state.carton && p.upc === upc && p.shelf === shelf);
  return left ? next : { ...next, sheets: next.sheets.filter((sheet) => sheet.name !== "remove") };
}

/** What the scanner can read on the current screen: shelf labels before a shelf is picked, then item labels. */
export function scanTargets(state: PutawayState) {
  const top = state.sheets.at(-1);
  if (state.view !== "putaway") return { shelves: false, items: [] };
  if (top?.name === "remove") return { shelves: false, items: [top.upc] };
  if (!state.shelf) return { shelves: true, items: [] };
  return { shelves: false, items: CARTONS[state.carton].lines.map((line) => line.upc) };
}

function scan(state: PutawayState, code: string): PutawayState {
  if (state.view !== "putaway" || state.dialog) return state;
  const top = state.sheets.at(-1);
  if (top?.name === "remove") return code === top.upc ? removeUnit(state, top.upc, top.shelf) : state;
  if (SHELF_CODE.test(code)) {
    if (!SHELF[code]) return { ...state, sheets: [], dialog: { name: "unknownShelf", code } };
    return { ...state, sheets: [], shelf: code, result: null };
  }
  if (isValidUpc(code)) return putAway(state, code);
  return state;
}

export function reduce(state: PutawayState, action: Action): PutawayState {
  switch (action.type) {
    case "openTask":
      return { ...state, view: "task", sheets: [], dialog: null };
    case "openCarton":
      return {
        ...state,
        view: "putaway",
        carton: action.carton,
        shelf: action.carton === state.carton ? state.shelf : null,
        startedAt: state.startedAt ?? action.at,
        result: null,
        sheets: [],
      };
    case "back":
      return { ...state, view: state.view === "putaway" ? "task" : "tasks", sheets: [], dialog: null, result: null };
    case "scan":
      return scan(state, action.code);
    case "changeShelf":
      return { ...state, shelf: null, result: null, sheets: [] };
    case "dismissResult":
      return { ...state, result: null, sheets: [] };
    case "undo":
      return { ...removePutaway(state, action.putaway), sheets: [] };
    case "undoAndReport": {
      const putaway = state.putaways.find((p) => p.id === action.putaway);
      if (!putaway) return state;
      const { carton, upc, shelf } = putaway;
      return withIssue({ ...removePutaway(state, putaway.id), sheets: [] }, { kind: action.kind, units: 1, carton, upc, shelf });
    }
    case "reportOverage":
      return withIssue(
        { ...state, result: null, sheets: [] },
        { kind: "overage", units: 1, carton: state.carton, upc: action.upc, shelf: state.shelf ?? undefined },
      );
    case "reportItem": {
      const closed = { ...state, sheets: [] };
      if (pendingUnits(state, state.carton, action.upc) === 0) return closed;
      return withIssue(closed, { kind: action.kind, units: 1, carton: state.carton, upc: action.upc });
    }
    case "setIssueUnits": {
      const { upc, kind } = action;
      const current = issueUnits(state, state.carton, upc, kind);
      const units = Math.max(0, Math.min(action.units, current + pendingUnits(state, state.carton, upc)));
      const others = state.issues.filter((i) => !(i.carton === state.carton && i.upc === upc && i.kind === kind));
      const cleared = { ...state, issues: others };
      return units ? withIssue(cleared, { kind, units, carton: state.carton, upc }) : cleared;
    }
    case "manualPutaway":
      return putAway(state, action.upc);
    case "removeUnit":
      return removeUnit(state, action.upc, action.shelf);
    case "openSheet":
      return { ...state, sheets: [...state.sheets, action.sheet] };
    case "closeSheet":
      return { ...state, sheets: state.sheets.slice(0, -1) };
    case "pickShelf": {
      const reason = state.sheets.findLast((sheet) => sheet.name === "pickShelf")?.reason;
      return {
        ...state,
        shelf: action.code,
        result: null,
        sheets: [],
        dialog: reason === "unreadable" ? { name: "reportLabel", shelf: action.code } : null,
      };
    }
    case "unknownShelf": {
      if (state.dialog?.name !== "unknownShelf") return state;
      const open = { ...state, dialog: null, sheets: [{ name: "pickShelf", reason: "unknown" } as const] };
      return action.report ? withIssue(open, { kind: "unknownShelf", units: 1, shelf: state.dialog.code }) : open;
    }
    case "reportLabel":
      if (state.dialog?.name !== "reportLabel") return state;
      return withIssue({ ...state, dialog: null }, { kind: "damagedLabel", units: 1, shelf: state.dialog.shelf });
    case "closeDialog":
      return { ...state, dialog: null };
    case "complete":
      return { ...state, complete: true, view: "tasks", sheets: [], dialog: null };
    case "load":
      return action.state;
  }
}

export function initialState(): PutawayState {
  return {
    view: "tasks",
    carton: 0,
    shelf: null,
    result: null,
    sheets: [],
    dialog: null,
    putaways: [],
    issues: [],
    nextId: 1,
    startedAt: null,
    complete: false,
  };
}
