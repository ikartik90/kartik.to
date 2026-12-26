import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "../route";

const getCurrentWeather = vi.hoisted(() => vi.fn());
vi.mock("@/lib/weather", () => ({ getCurrentWeather }));

const reading = { condition: "snow", time: "day", temperatureC: -3.4, place: "Toronto" };

describe("GET /api/weather", () => {
  afterEach(() => vi.resetAllMocks());

  it("answers with the reading, kept at the edge for as long as it is current", async () => {
    getCurrentWeather.mockResolvedValue(reading);
    const response = await GET();
    expect(await response.json()).toEqual(reading);
    expect(response.headers.get("cache-control")).toContain("s-maxage=900");
  });

  it("answers null when there is none, and keeps nobody waiting on that answer", async () => {
    getCurrentWeather.mockResolvedValue(null);
    const response = await GET();
    expect(await response.json()).toBeNull();
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
});
