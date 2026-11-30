import { CARTONS, TASK, UNKNOWN_SHELF, msBeforeClock } from "./data";
import { initialState, pendingUnits, reduce, shelfCount, type Action, type Putaway, type PutawayState } from "./putaway";

export interface ShelfLabel {
  id: string;
  code: string;
  readable: boolean;
  tag?: string;
}

export const TORN_LABEL = "torn-M-003-B";

export const shelfLabels: ShelfLabel[] = [
  { id: "M-003-B", code: "M-003-B", readable: true },
  { id: "M-003-A", code: "M-003-A", readable: true },
  { id: "K-012-C", code: "K-012-C", readable: true },
  { id: "X-077-C", code: "X-077-C", readable: true },
  { id: "X-079-A", code: "X-079-A", readable: true },
  { id: "X-123-A", code: "X-123-A", readable: true },
  { id: UNKNOWN_SHELF, code: UNKNOWN_SHELF, readable: true, tag: "Unknown shelf" },
  { id: TORN_LABEL, code: "M-003-B", readable: false, tag: "Torn label" },
];

export interface Scenario {
  id: string;
  name: string;
  description: string;
  /** The label the scanner points at when the scenario starts. */
  aim?: string;
  state: () => PutawayState;
}

const PHANTOM = "198967641692";
const DEEP_WATER_9_5 = "199780415019";
const DEEP_WATER_6_5 = "199780415224";
const DARK_MODE = "198960345337";

const started = (): PutawayState => ({ ...initialState(), startedAt: Date.now() - msBeforeClock(TASK.started) });
const from = (...actions: Action[]) => actions.reduce(reduce, started());
const open = (carton: number): Action => ({ type: "openCarton", carton, at: Date.now() });

// Carton 3 four units in, as the Figma's put-away frames show it.
const EARLIER: Omit<Putaway, "id" | "carton">[] = [
  { upc: PHANTOM, shelf: "M-003-B", time: "8:44 AM" },
  { upc: DEEP_WATER_9_5, shelf: "X-079-A", time: "8:47 AM" },
  { upc: DEEP_WATER_9_5, shelf: "X-079-A", time: "8:47 AM" },
  { upc: DEEP_WATER_6_5, shelf: "X-123-A", time: "8:51 AM" },
];

function carton3(...actions: Action[]): PutawayState {
  const putaways = EARLIER.map((p, n) => ({ ...p, id: n + 1, carton: 2 }));
  const start = { ...started(), putaways, nextId: putaways.length + 1 };
  return [{ type: "openTask" } as const, open(2), ...actions].reduce(reduce, start);
}
const scan = (code: string): Action => ({ type: "scan", code });

// Shelves every unit still in Receiving onto its home shelf, bar the ones reported.
function finished(): PutawayState {
  let state = from(
    open(0),
    { type: "setIssueUnits", upc: CARTONS[0].lines[0].upc, kind: "boxDamage", units: 1 },
    { type: "setIssueUnits", upc: CARTONS[0].lines[3].upc, kind: "itemShortage", units: 1 },
    open(3),
    { type: "setIssueUnits", upc: CARTONS[3].lines[1].upc, kind: "itemDamage", units: 1 },
    open(5),
    { type: "setIssueUnits", upc: CARTONS[5].lines[2].upc, kind: "itemShortage", units: 2 },
  );
  CARTONS.forEach((carton, index) => {
    state = reduce(state, open(index));
    for (const { upc, plan } of carton.lines) {
      for (const [shelf, units] of Object.entries(plan)) {
        state = reduce(state, scan(shelf));
        while (shelfCount(state, index, upc, shelf) < units && pendingUnits(state, index, upc) > 0)
          state = reduce(state, scan(upc));
      }
    }
  });
  return reduce({ ...state, view: "putaway", result: null }, { type: "back" });
}

export const SCENARIOS: Scenario[] = [
  {
    id: "happy",
    name: "Put away a carton",
    description: "Open the task and start any carton. Scan M-003-B, then each item on it.",
    aim: "M-003-B",
    state: initialState,
  },
  {
    id: "overage",
    name: "Extra unit turns up",
    description: "All three blue 9.5 shoes in carton 3 are shelved. Scan a fourth at M-003-B and report the overage.",
    aim: DEEP_WATER_9_5,
    state: () => carton3(scan("M-003-B"), scan(PHANTOM), scan(DEEP_WATER_9_5)),
  },
  {
    id: "unknownShelf",
    name: "Unrecognised shelf label",
    description: "S-003-R matches no shelf. Pick the shelf manually or report the label.",
    aim: UNKNOWN_SHELF,
    state: () => carton3(),
  },
  {
    id: "tornLabel",
    name: "Torn shelf label",
    description: "Tap “Trouble scanning?”, pick M-003-B and report the torn label.",
    aim: TORN_LABEL,
    state: () => carton3(),
  },
  {
    id: "wrongItem",
    name: "Wrong item scanned",
    description: "A unit just went onto the shelf by mistake. Undo it from the scan result.",
    state: () => carton3(scan("M-003-B"), scan(DARK_MODE)),
  },
  {
    id: "wrongShelf",
    name: "Wrong shelf scanned",
    description: "M-003-B lists 2 Phantom units that went onto another shelf. Tap them in “Review items” and scan both off.",
    aim: PHANTOM,
    state: () => carton3(scan("M-003-B"), scan(PHANTOM)),
  },
  {
    id: "finish",
    name: "Finish the task",
    description: "Every carton is done. Mark the task complete.",
    state: finished,
  },
];
