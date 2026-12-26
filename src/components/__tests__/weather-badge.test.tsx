// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WeatherReading } from "@/domain/weather";

const reading: WeatherReading = {
  condition: "cloudy",
  time: "night",
  temperatureC: 2.6,
  place: "Toronto",
  timeZone: "America/Toronto",
};

const answer = (body: unknown, ok = true) =>
  vi.fn().mockImplementation(async () => ({ ok, json: async () => body }) as Response);

// The reading is remembered by the module, so each test takes a fresh one.
async function mount() {
  const { WeatherBadge } = await import("../weather-badge");
  const view = render(<WeatherBadge />);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
  return { ...view, WeatherBadge };
}

describe("WeatherBadge", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers({ now: new Date("2026-12-26T15:43:20Z") });
    vi.stubGlobal("fetch", answer(reading));
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("names the place, then its time and temperature, then draws its sky", async () => {
    const { container } = await mount();
    const badge = screen.getByRole("img", { name: "Weather in Toronto at 10:43 AM: 3°C, cloudy" });
    expect(badge.textContent).toBe("Toronto10:43 AM · 3°C");
    const drawing = container.querySelector("[data-variant]")!;
    expect(
      screen.getByText("10:43 AM · 3°C").compareDocumentPosition(drawing) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(drawing.getAttribute("data-variant")).toBe(
      "Weather=Cloudy, Time=Night",
    );
  });

  it("keeps the place's own time, to the minute", async () => {
    await mount();
    await act(async () => void (await vi.advanceTimersByTimeAsync(39_000)));
    expect(screen.getByText(/^10:43 AM/)).toBeDefined();
    await act(async () => void (await vi.advanceTimersByTimeAsync(1_000)));
    expect(screen.getByText(/^10:44 AM/)).toBeDefined();
    await act(async () => void (await vi.advanceTimersByTimeAsync(76 * 60_000)));
    expect(screen.getByText(/^12:00 PM/)).toBeDefined();
  });

  it("says the whole reading under the cursor", async () => {
    await mount();
    fireEvent.pointerEnter(screen.getByRole("img"), { pointerType: "mouse" });
    expect(document.querySelector("[data-visible]")?.textContent).toBe("Toronto, 3°C, cloudy");
  });

  it.each([
    ["the service has none", answer(null)],
    ["the request is refused", answer({}, false)],
    ["the answer is not a reading", answer({ condition: "frogs" })],
    ["the network is down", vi.fn().mockRejectedValue(new Error("offline"))],
  ])("shows nothing when %s", async (_, fetch) => {
    vi.stubGlobal("fetch", fetch);
    await mount();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("asks once for a visit, whichever pages show it", async () => {
    const { unmount, WeatherBadge } = await mount();
    unmount();
    render(<WeatherBadge />);
    // At once, so it does not blink out between pages.
    expect(screen.getByRole("img")).toBeDefined();
    expect(fetch).toHaveBeenCalledOnce();
  });

  it("keeps up with the sky while the page stays open, holding the last reading if one fails", async () => {
    await mount();
    vi.stubGlobal("fetch", answer({ ...reading, temperatureC: 5 }));
    await act(async () => void (await vi.advanceTimersByTimeAsync(15 * 60_000)));
    expect(screen.getByRole("img", { name: /5°C/ })).toBeDefined();

    vi.stubGlobal("fetch", answer(null));
    await act(async () => void (await vi.advanceTimersByTimeAsync(15 * 60_000)));
    expect(screen.getByRole("img", { name: /5°C/ })).toBeDefined();
  });
});
