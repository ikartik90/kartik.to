// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { WeatherReading } from "@/domain/weather";

const reading: WeatherReading = {
  condition: "cloudy",
  readAt: Date.parse("2026-12-26T15:30:00Z"),
  daylight: [
    { sunrise: Date.parse("2026-12-26T12:50:00Z"), sunset: Date.parse("2026-12-26T21:46:00Z") },
    { sunrise: Date.parse("2026-12-27T12:50:00Z"), sunset: Date.parse("2026-12-27T21:47:00Z") },
  ],
  temperatureC: 2.6,
  place: "Toronto, ON",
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
    const badge = screen.getByRole("img", { name: "Weather in Toronto, ON at 10:43 AM: 3°C, cloudy" });
    expect(badge.textContent).toBe("Toronto, ON10:43 AM · 3°C");
    const drawing = container.querySelector("[data-variant]")!;
    expect(
      screen.getByText("10:43 AM · 3°C").compareDocumentPosition(drawing) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(drawing.getAttribute("data-variant")).toBe(
      "Weather=Cloudy, Time=Day",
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
    expect(document.querySelector("[data-visible]")?.textContent).toBe("Toronto, ON, 3°C, cloudy");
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
    expect(fetch).toHaveBeenCalledOnce();
    vi.stubGlobal(
      "fetch",
      answer({ ...reading, readAt: Date.parse("2026-12-26T15:45:00Z"), temperatureC: 5 }),
    );
    await act(async () => void (await vi.advanceTimersByTimeAsync(99_000)));
    expect(fetch).not.toHaveBeenCalled();
    // On the quarter hour, not a quarter of an hour after the page opened.
    await act(async () => void (await vi.advanceTimersByTimeAsync(1_000)));
    expect(screen.getByRole("img", { name: /5°C/ })).toBeDefined();
    await act(async () => void (await vi.advanceTimersByTimeAsync(14 * 60_000)));
    expect(fetch).toHaveBeenCalledOnce();

    vi.stubGlobal("fetch", answer(null));
    await act(async () => void (await vi.advanceTimersByTimeAsync(5 * 60_000)));
    expect(screen.getByRole("img", { name: /5°C/ })).toBeDefined();
  });

  it("changes the sun for the moon at sunset, whatever the reading's age", async () => {
    vi.setSystemTime("2026-12-26T21:44:30Z");
    const { container } = await mount();
    const sky = () => container.querySelector("[data-variant]")?.getAttribute("data-variant");
    vi.stubGlobal("fetch", answer(null));
    await act(async () => void (await vi.advanceTimersByTimeAsync(60_000)));
    expect(sky()).toBe("Weather=Cloudy, Time=Day");
    await act(async () => void (await vi.advanceTimersByTimeAsync(30_000)));
    expect(sky()).toBe("Weather=Cloudy, Time=Night");
  });

  it("catches up the moment a page left in the background is looked at again", async () => {
    await mount();
    vi.stubGlobal(
      "fetch",
      answer({ ...reading, readAt: Date.parse("2026-12-27T01:30:00Z"), temperatureC: -4 }),
    );
    // The clock moves on with no timer having run, as in a sleeping tab.
    vi.setSystemTime("2026-12-27T01:42:00Z");
    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(screen.getByRole("img", { name: /at 8:42 PM: -4°C/ })).toBeDefined();
    expect(document.querySelector("[data-variant]")?.getAttribute("data-variant")).toContain("Time=Night");
  });
});
