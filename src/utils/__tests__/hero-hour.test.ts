// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HERO_SCRIPT, HOURS, hourAt } from "../hero-hour";

/** A moment by Toronto's winter clock, five hours behind UTC. */
const toronto = (hour: number, minute = 0) => Date.UTC(2026, 0, 15, hour + 5, minute);

describe("hourAt", () => {
  it.each([
    [0, "night"],
    [4, "night"],
    [5, "preDawn"],
    [8, "sunrise"],
    [11, "daytime"],
    [16, "dusk"],
    [20, "sunset"],
    [23, "night"],
  ])("at %i o'clock in Toronto is %s", (hour, id) => {
    expect(hourAt(toronto(hour))).toBe(id);
  });

  it("changes on the hour, not before", () => {
    expect(hourAt(toronto(7, 59))).toBe("preDawn");
  });

  it("follows Toronto's summer clock", () => {
    expect(hourAt(Date.UTC(2026, 6, 15, 12))).toBe("sunrise");
  });
});

describe("HERO_SCRIPT", () => {
  const root = document.documentElement;
  const load = (address: string) => {
    history.replaceState(null, "", address);
    new Function(HERO_SCRIPT)();
    return { hero: root.dataset.hero, hour: root.dataset.hour };
  };

  beforeEach(() => vi.useFakeTimers({ toFake: ["Date"] }));
  afterEach(() => {
    vi.useRealTimers();
    delete root.dataset.hero;
    delete root.dataset.hour;
    history.replaceState(null, "", "/");
  });

  it.each(["/", "/?hero=other", "/?look=newline"])("leaves the hero as it is at %s", (address) => {
    expect(load(address)).toEqual({ hero: undefined, hour: undefined });
  });

  it("opens the gradient one at ?hero=gradient, on the hour `hourAt` gives", () => {
    const opened = Array.from({ length: 24 }, (_, hour) => {
      vi.setSystemTime(toronto(hour));
      return load("/?look=newline&hero=gradient");
    });
    expect(opened).toEqual(
      Array.from({ length: 24 }, (_, hour) => ({ hero: "gradient", hour: hourAt(toronto(hour)) })),
    );
    expect(new Set(opened.map(({ hour }) => hour)).size).toBe(HOURS.length);
  });
});
