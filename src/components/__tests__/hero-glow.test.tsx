// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HeroGlow } from "../hero-glow";

const root = document.documentElement;
const pressed = () => screen.getAllByRole("button", { pressed: true }).map((button) => button.getAttribute("aria-label"));

describe("HeroGlow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    // 10:59 AM in Toronto.
    vi.setSystemTime(Date.UTC(2026, 0, 15, 15, 59));
    root.dataset.hero = "gradient";
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    delete root.dataset.hero;
    delete root.dataset.hour;
  });

  it("offers the six times of day in order, the one it is now pressed", () => {
    render(<HeroGlow />);
    expect(screen.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual([
      "Pre-dawn",
      "Sunrise",
      "Daytime",
      "Dusk",
      "Sunset",
      "Night",
    ]);
    expect(pressed()).toEqual(["Sunrise"]);
    expect(root.dataset.hour).toBe("sunrise");
  });

  it("moves on with the clock", () => {
    render(<HeroGlow />);
    act(() => vi.advanceTimersByTime(60_000));
    expect(pressed()).toEqual(["Daytime"]);
    expect(root.dataset.hour).toBe("daytime");
  });

  it("shows the one picked, and keeps it as the clock moves on", () => {
    render(<HeroGlow />);
    fireEvent.click(screen.getByRole("button", { name: "Night" }));
    expect(root.dataset.hour).toBe("night");
    act(() => vi.advanceTimersByTime(60_000));
    expect(pressed()).toEqual(["Night"]);
    expect(root.dataset.hour).toBe("night");
  });

  it("leaves the page alone under the plain hero", () => {
    delete root.dataset.hero;
    render(<HeroGlow />);
    expect(root.dataset.hour).toBeUndefined();
  });
});
