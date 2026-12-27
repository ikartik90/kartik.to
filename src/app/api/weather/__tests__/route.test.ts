import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "../route";

const getCurrentWeather = vi.hoisted(() => vi.fn());
vi.mock("@/lib/weather", () => ({ getCurrentWeather }));

const at = (time: string) => Date.parse(`2026-12-26T${time}Z`);
const reading = { condition: "snow", readAt: at("15:30:00"), temperatureC: -3.4, place: "Toronto" };

describe("GET /api/weather", () => {
  beforeEach(() => vi.useFakeTimers({ now: at("15:43:20") }));
  afterEach(() => {
    vi.useRealTimers();
    vi.resetAllMocks();
  });

  it("answers with a fresh reading, kept at the edge only until the next one is due", async () => {
    getCurrentWeather.mockResolvedValue(reading);
    const response = await GET();
    expect(getCurrentWeather).toHaveBeenCalledWith({ fresh: true });
    expect(await response.json()).toEqual(reading);
    // No `stale-while-revalidate`: it would hand out the last reading, however old, first.
    expect(response.headers.get("cache-control")).toBe("public, max-age=0, s-maxage=100");
  });

  it.each([
    ["the service is late with the new reading", { ...reading, readAt: at("15:15:00") }],
    ["there is none", null],
  ])("asks again within the minute when %s", async (_, answer) => {
    getCurrentWeather.mockResolvedValue(answer);
    const response = await GET();
    expect(await response.json()).toEqual(answer);
    expect(response.headers.get("cache-control")).toBe("public, max-age=0, s-maxage=60");
  });
});
