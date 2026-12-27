import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getCurrentWeather } from "../weather";
import { WEATHER_LOCATION } from "@/data/weather-location";

// Copied from a real response, so a field the API renames breaks this too.
function currentPayload(over: Record<string, unknown> = {}) {
  return {
    latitude: 43.646603,
    longitude: -79.38272,
    timezone: "America/Toronto",
    current_units: { temperature_2m: "°C", weather_code: "wmo code" },
    current: {
      time: 1788368400,
      interval: 900,
      temperature_2m: 23.7,
      weather_code: 3,
      visibility: 13100,
      ...over,
    },
    daily: {
      time: [1788321600, 1788408000],
      sunrise: [1788345900, 1788432360],
      sunset: [1788392940, 1788479220],
    },
  };
}

function respondWith(body: unknown, ok = true) {
  return vi.fn().mockResolvedValue({
    ok,
    json: async () => body,
  } as Response);
}

describe("getCurrentWeather", () => {
  beforeEach(() => vi.stubGlobal("fetch", respondWith(currentPayload())));
  afterEach(() => vi.unstubAllGlobals());

  it("reads the current sky at the configured place", async () => {
    expect(await getCurrentWeather()).toEqual({
      condition: "cloudy",
      readAt: 1788368400_000,
      daylight: [
        { sunrise: 1788345900_000, sunset: 1788392940_000 },
        { sunrise: 1788432360_000, sunset: 1788479220_000 },
      ],
      temperatureC: 23.7,
      place: WEATHER_LOCATION.place,
      timeZone: "America/Toronto",
    });
  });

  it("asks for exactly the fields it uses, at the configured coordinates", async () => {
    await getCurrentWeather();
    const url = new URL(vi.mocked(fetch).mock.calls[0][0] as string);
    expect(url.origin + url.pathname).toBe(
      "https://api.open-meteo.com/v1/forecast",
    );
    expect(url.searchParams.get("latitude")).toBe(
      String(WEATHER_LOCATION.latitude),
    );
    expect(url.searchParams.get("longitude")).toBe(
      String(WEATHER_LOCATION.longitude),
    );
    expect(url.searchParams.get("current")?.split(",").sort()).toEqual([
      "temperature_2m",
      "visibility",
      "weather_code",
    ]);
    // Today's and tomorrow's by the place's own calendar, so a reading outlives midnight.
    expect(url.searchParams.get("daily")).toBe("sunrise,sunset");
    expect(url.searchParams.get("forecast_days")).toBe("2");
    expect(url.searchParams.get("timezone")).toBe("America/Toronto");
    expect(url.searchParams.get("timeformat")).toBe("unixtime");
  });

  it("lets a page be kept, and goes to the service itself when asked for a fresh one", async () => {
    await getCurrentWeather();
    expect(vi.mocked(fetch).mock.calls[0][1]).toEqual({ next: { revalidate: 900 } });
    await getCurrentWeather({ fresh: true });
    expect(vi.mocked(fetch).mock.calls[1][1]).toEqual({ cache: "no-store" });
  });

  it("lets visibility pick out haze from an otherwise open sky", async () => {
    vi.stubGlobal(
      "fetch",
      respondWith(currentPayload({ weather_code: 0, visibility: 2200 })),
    );
    expect((await getCurrentWeather())?.condition).toBe("haze");
  });

  it("returns nothing when the service answers with an error status", async () => {
    vi.stubGlobal("fetch", respondWith({ error: true }, false));
    expect(await getCurrentWeather()).toBeNull();
  });

  it("returns nothing when the service answers with a shape it does not know", async () => {
    vi.stubGlobal("fetch", respondWith({ current: { temp: 22.6 } }));
    expect(await getCurrentWeather()).toBeNull();
  });

  it("returns nothing when the request throws outright", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("ENOTFOUND")));
    expect(await getCurrentWeather()).toBeNull();
  });

  it("survives a response with no visibility field at all", async () => {
    const payload = currentPayload();
    delete (payload.current as Record<string, unknown>).visibility;
    vi.stubGlobal("fetch", respondWith(payload));
    expect((await getCurrentWeather())?.condition).toBe("cloudy");
  });
});
