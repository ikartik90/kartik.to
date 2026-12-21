import { describe, expect, it, onTestFinished, vi } from "vitest";
import { allCartonsDone, cartonProgress, cartonStatus, issueCount, pendingUnits, reduce, shelfCount, shelvedByShelf, totals } from "../putaway";
import { SCENARIOS, shelfLabels } from "../scenarios";
import { formatElapsed } from "../elapsed";

const scenario = (id: string) => SCENARIOS.find((s) => s.id === id)!;

describe("scenarios", () => {
  it("each aim at a label the sidebar prints", () => {
    const ids = shelfLabels.map((label) => label.id);
    for (const s of SCENARIOS) {
      if (s.aim && !/^\d{12}$/.test(s.aim)) expect(ids).toContain(s.aim);
    }
  });

  it("start the happy path on the task list, with no carton started", () => {
    const state = scenario("happy").state();
    expect(state.view).toBe("tasks");
    expect([0, 1, 2, 3, 4, 5].map((carton) => cartonStatus(state, carton))).toEqual(Array(6).fill("notStarted"));
    expect(issueCount(state)).toBe(0);
    expect(state.startedAt).toBeNull();
  });

  it("time the tasks they open partway through from 1h 11m before the clock, as the Figma does", () => {
    // A clock that moves between the two reads shows 1h 10m on a slow runner.
    vi.useFakeTimers();
    onTestFinished(() => {
      vi.useRealTimers();
    });
    for (const s of SCENARIOS.filter((s) => s.id !== "happy")) {
      expect(formatElapsed(Date.now() - s.state().startedAt!)).toBe("1h 11m");
    }
  });

  it("pick up carton 3 four units in, as the Figma's frames show it", () => {
    const state = scenario("unknownShelf").state();
    expect(cartonProgress(state, 2)).toEqual({ putAway: 4, total: 12 });
    expect(shelvedByShelf(state, "199780415019")).toEqual([{ shelf: "X-079-A", count: 2, time: "8:47 AM" }]);
    expect(issueCount(state)).toBe(0);
  });

  it("leave nothing of the blue 9.5 in Receiving before the extra unit", () => {
    const state = scenario("overage").state();
    expect(pendingUnits(state, 2, "199780415019")).toBe(0);
    expect(reduce(state, { type: "scan", code: "199780415019" }).result).toEqual({
      kind: "overage",
      upc: "199780415019",
    });
  });

  it("wait on Pick a shelf for the label problems", () => {
    for (const id of ["unknownShelf", "tornLabel"]) {
      const state = scenario(id).state();
      expect(state.view).toBe("putaway");
      expect(state.shelf).toBeNull();
    }
  });

  it("show a fresh put-away to undo for the wrong item", () => {
    expect(scenario("wrongItem").state().result).toMatchObject({ kind: "moved" });
  });

  it("put both of M-003-B's Phantom units on it for the wrong shelf", () => {
    const state = scenario("wrongShelf").state();
    expect(shelfCount(state, 2, "198967641692", "M-003-B")).toBe(2);
  });

  it("finish with 67 of 72 put away and five issues", () => {
    const state = scenario("finish").state();
    expect(allCartonsDone(state)).toBe(true);
    expect(totals(state)).toMatchObject({ putAway: 67, units: 72, cartonsDone: 6 });
    expect(issueCount(state)).toBe(5);
    expect(state.view).toBe("task");
  });
});
