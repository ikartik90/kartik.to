import { describe, expect, it } from "vitest";
import {
  allCartonsDone,
  cartonProgress,
  cartonShelves,
  cartonStatus,
  initialState,
  issueCount,
  issueUnits,
  itemShelves,
  pendingUnits,
  reduce,
  scanTargets,
  shelfCount,
  shelfItems,
  shelvedByShelf,
  type PutawayState,
} from "../putaway";

const PHANTOM = "198967641692";
const DEEP_WATER_9_5 = "199780415019";
const DEEP_WATER_6_5 = "199780415224";
const DARK_MODE = "198960345337";

const run = (state: PutawayState, ...actions: Parameters<typeof reduce>[1][]) =>
  actions.reduce(reduce, state);

const onCarton3 = () => run(initialState(), { type: "openTask" }, { type: "openCarton", carton: 2, at: 1000 });
const onShelf = (shelf = "M-003-B") => run(onCarton3(), { type: "scan", code: shelf });
const scans = (state: PutawayState, ...codes: string[]) => run(state, ...codes.map((code) => ({ type: "scan", code }) as const));
/** All three blue 9.5 units shelved, ending on M-003-B. */
const allDeepWater = () =>
  scans(onShelf("X-079-A"), DEEP_WATER_9_5, DEEP_WATER_9_5, "M-003-B", DEEP_WATER_9_5);

describe("the shipment as the prototype opens it", () => {
  it("has no carton started and no issues", () => {
    const state = initialState();
    expect(CARTON_STATUSES(state)).toEqual(Array(6).fill("notStarted"));
    expect(cartonProgress(state, 2)).toEqual({ putAway: 0, total: 12 });
    expect(issueCount(state)).toBe(0);
    expect(allCartonsDone(state)).toBe(false);
  });

  it("lists each item's shelves with nothing on them yet", () => {
    expect(itemShelves(onCarton3(), DEEP_WATER_9_5)).toEqual([
      { shelf: "M-003-B", required: 1, putAway: 0 },
      { shelf: "X-079-A", required: 2, putAway: 0 },
    ]);
  });
});

describe("what each shelf takes", () => {
  it("lists the carton's items a shelf takes, in the carton's order", () => {
    expect(shelfItems(onCarton3(), "M-003-B")).toEqual([PHANTOM, DEEP_WATER_9_5, DARK_MODE]);
    expect(shelfItems(onCarton3(), "K-012-C")).toEqual([DEEP_WATER_6_5]);
  });

  it("lists the carton's shelves with the current one first and the rest by code", () => {
    expect(cartonShelves(onShelf("M-003-B"))).toEqual(["M-003-B", "K-012-C", "X-077-C", "X-079-A", "X-123-A"]);
    expect(cartonShelves(onCarton3())).toEqual(["K-012-C", "M-003-B", "X-077-C", "X-079-A", "X-123-A"]);
  });

  it("groups an item's shelved units by shelf, with the latest one's time", () => {
    const state = run(onShelf(), { type: "scan", code: PHANTOM });
    expect(shelvedByShelf(state, PHANTOM)).toEqual([{ shelf: "M-003-B", count: 1, time: undefined }]);
  });
});

const CARTON_STATUSES = (state: PutawayState) => [0, 1, 2, 3, 4, 5].map((carton) => cartonStatus(state, carton));

describe("scanning a shelf", () => {
  it("does nothing outside a carton", () => {
    const state = initialState();
    expect(reduce(state, { type: "scan", code: "M-003-B" })).toBe(state);
  });

  it("picks a shelf the system knows", () => {
    expect(onShelf().shelf).toBe("M-003-B");
  });

  it("asks about a shelf code the system doesn't know, and keeps the current shelf", () => {
    const state = run(onShelf(), { type: "scan", code: "S-003-R" });
    expect(state.dialog).toEqual({ name: "unknownShelf", code: "S-003-R" });
    expect(state.shelf).toBe("M-003-B");
  });

  it("switches to another shelf mid-carton", () => {
    expect(run(onShelf(), { type: "scan", code: "M-003-A" }).shelf).toBe("M-003-A");
  });
});

describe("scanning an item", () => {
  it("does nothing before a shelf is picked", () => {
    const state = onCarton3();
    expect(reduce(state, { type: "scan", code: PHANTOM })).toBe(state);
  });

  it("moves one unit from Receiving to the shelf", () => {
    const state = run(onShelf(), { type: "scan", code: PHANTOM });
    expect(cartonProgress(state, 2).putAway).toBe(1);
    expect(pendingUnits(state, 2, PHANTOM)).toBe(2);
    expect(state.result).toMatchObject({ kind: "moved" });
    expect(state.putaways.at(-1)).toMatchObject({ upc: PHANTOM, shelf: "M-003-B", carton: 2 });
  });

  it("flags an overage past the shelf's count and moves nothing, though other cartons hold the item", () => {
    const full = scans(onShelf(), PHANTOM, PHANTOM);
    const state = scans(full, PHANTOM);
    expect(state.result).toEqual({ kind: "overage", upc: PHANTOM });
    expect(state.putaways).toBe(full.putaways);
    expect(shelfCount(state, 2, PHANTOM, "M-003-B")).toBe(2);
  });

  it("flags an overage on a shelf the item isn't planned for", () => {
    const shelf = onShelf("M-003-A");
    const state = run(shelf, { type: "scan", code: PHANTOM });
    expect(state.result).toEqual({ kind: "overage", upc: PHANTOM });
    expect(state.putaways).toBe(shelf.putaways);
  });

  it("flags an item with nothing left in Receiving and moves nothing", () => {
    const full = allDeepWater();
    const state = scans(full, DEEP_WATER_9_5);
    expect(state.result).toEqual({ kind: "overage", upc: DEEP_WATER_9_5 });
    expect(state.putaways).toBe(full.putaways);
  });

  it("is ignored while a dialog waits for an answer", () => {
    const state = run(onShelf(), { type: "scan", code: "S-003-R" });
    expect(reduce(state, { type: "scan", code: PHANTOM })).toBe(state);
  });

  it("closes an open sheet and carries on", () => {
    const state = run(onShelf(), { type: "openSheet", sheet: { name: "review" } }, { type: "scan", code: PHANTOM });
    expect(state.sheets).toEqual([]);
    expect(state.result).toMatchObject({ kind: "moved" });
  });
});

describe("undoing a put-away", () => {
  const scanned = () => run(onShelf(), { type: "scan", code: PHANTOM });

  it("returns the unit to Receiving", () => {
    const state = scanned();
    const id = state.putaways.at(-1)!.id;
    const undone = reduce(state, { type: "undo", putaway: id });
    expect(pendingUnits(undone, 2, PHANTOM)).toBe(3);
    expect(undone.result).toBeNull();
  });

  it("and reporting it records the unit as an issue", () => {
    const state = scanned();
    const id = state.putaways.at(-1)!.id;
    const reported = reduce(state, { type: "undoAndReport", putaway: id, kind: "itemDamage" });
    expect(cartonProgress(reported, 2).putAway).toBe(0);
    expect(pendingUnits(reported, 2, PHANTOM)).toBe(2);
    expect(issueCount(reported)).toBe(1);
  });
});

describe("reporting an item before it goes on the shelf", () => {
  it("takes one unit out of Receiving as that issue", () => {
    const state = run(onShelf(), { type: "reportItem", upc: DARK_MODE, kind: "boxDamage" });
    expect(issueUnits(state, 2, DARK_MODE, "boxDamage")).toBe(1);
    expect(pendingUnits(state, 2, DARK_MODE)).toBe(2);
    expect(state.sheets).toEqual([]);
  });

  it("does nothing once Receiving has none left", () => {
    expect(issueCount(reduce(allDeepWater(), { type: "reportItem", upc: DEEP_WATER_9_5, kind: "itemDamage" }))).toBe(0);
  });
});

describe("reporting an overage", () => {
  it("adds an issue without touching Receiving", () => {
    const state = reduce(scans(allDeepWater(), DEEP_WATER_9_5), { type: "reportOverage", upc: DEEP_WATER_9_5 });
    expect(issueCount(state)).toBe(1);
    expect(pendingUnits(state, 2, DEEP_WATER_9_5)).toBe(0);
    expect(state.result).toBeNull();
  });
});

describe("pending units marked as issues", () => {
  it("leave Receiving, up to the units still there", () => {
    const state = run(onCarton3(), { type: "setIssueUnits", upc: DARK_MODE, kind: "boxDamage", units: 5 });
    expect(pendingUnits(state, 2, DARK_MODE)).toBe(0);
    expect(issueCount(state)).toBe(3);
  });

  it("go back when the count drops", () => {
    const state = run(
      onCarton3(),
      { type: "setIssueUnits", upc: DARK_MODE, kind: "boxDamage", units: 2 },
      { type: "setIssueUnits", upc: DARK_MODE, kind: "boxDamage", units: 0 },
    );
    expect(pendingUnits(state, 2, DARK_MODE)).toBe(3);
    expect(issueCount(state)).toBe(0);
  });
});

describe("removing units from a shelf", () => {
  const onWrongShelf = () =>
    run(scans(onShelf(), PHANTOM, PHANTOM), {
      type: "openSheet",
      sheet: { name: "remove", upc: PHANTOM, shelf: "M-003-B" },
    });

  it("takes one unit off per scan of that item", () => {
    const state = reduce(onWrongShelf(), { type: "scan", code: PHANTOM });
    expect(shelfCount(state, 2, PHANTOM, "M-003-B")).toBe(1);
    expect(state.sheets.at(-1)).toMatchObject({ name: "remove" });
  });

  it("ignores other barcodes", () => {
    const state = onWrongShelf();
    expect(reduce(state, { type: "scan", code: DARK_MODE })).toBe(state);
  });

  it("closes once the shelf has none left", () => {
    const state = run(onWrongShelf(), { type: "scan", code: PHANTOM }, { type: "scan", code: PHANTOM });
    expect(shelfCount(state, 2, PHANTOM, "M-003-B")).toBe(0);
    expect(state.sheets).toEqual([]);
    expect(pendingUnits(state, 2, PHANTOM)).toBe(3);
  });
});

describe("what the scanner can read", () => {
  it("reads nothing outside a carton", () => {
    expect(scanTargets(initialState())).toEqual({ shelves: false, items: [] });
    expect(scanTargets(run(initialState(), { type: "openTask" }))).toEqual({ shelves: false, items: [] });
  });

  it("reads shelf labels until a shelf is picked", () => {
    expect(scanTargets(onCarton3())).toEqual({ shelves: true, items: [] });
  });

  it("reads the carton's item labels on a shelf", () => {
    expect(scanTargets(onShelf())).toEqual({ shelves: false, items: [PHANTOM, DEEP_WATER_9_5, DEEP_WATER_6_5, DARK_MODE] });
  });

  it("reads only the item being removed", () => {
    const state = run(onShelf(), { type: "openSheet", sheet: { name: "remove", upc: PHANTOM, shelf: "M-003-B" } });
    expect(scanTargets(state)).toEqual({ shelves: false, items: [PHANTOM] });
  });
});

describe("a shelf label that won't scan", () => {
  it("offers to report the label once the shelf is picked from the list", () => {
    const state = run(
      onCarton3(),
      { type: "openSheet", sheet: { name: "pickShelf", reason: "unreadable" } },
      { type: "pickShelf", code: "M-003-B" },
    );
    expect(state.shelf).toBe("M-003-B");
    expect(state.dialog).toEqual({ name: "reportLabel", shelf: "M-003-B" });
    expect(issueCount(reduce(state, { type: "reportLabel" }))).toBe(1);
  });

  it("can report an unknown code before picking by hand", () => {
    const state = run(onShelf(), { type: "scan", code: "S-003-R" }, { type: "unknownShelf", report: true });
    expect(state.dialog).toBeNull();
    expect(state.sheets).toEqual([{ name: "pickShelf", reason: "unknown" }]);
    expect(issueCount(state)).toBe(1);
    expect(run(state, { type: "pickShelf", code: "M-003-A" }).dialog).toBeNull();
  });
});

describe("moving through the task", () => {
  it("keeps the shelf when returning to the same carton, and drops it for another", () => {
    const back = run(onShelf(), { type: "back" });
    expect(back.view).toBe("task");
    expect(reduce(back, { type: "openCarton", carton: 2, at: 2000 }).shelf).toBe("M-003-B");
    expect(reduce(back, { type: "openCarton", carton: 3, at: 2000 }).shelf).toBeNull();
  });

  it("has not started the task until a carton is picked", () => {
    expect(run(initialState(), { type: "openTask" }).startedAt).toBeNull();
  });

  it("starts the task when the first carton is picked, and keeps that start", () => {
    expect(onCarton3().startedAt).toBe(1000);
    expect(run(onCarton3(), { type: "back" }, { type: "openCarton", carton: 4, at: 9000 }).startedAt).toBe(1000);
  });

  it("finishes on the task list", () => {
    const state = run(onCarton3(), { type: "back" }, { type: "complete" });
    expect(state.complete).toBe(true);
    expect(state.view).toBe("tasks");
  });
});
