import { describe, expect, it } from "vitest";
import {
  WEATHER_CONDITIONS,
  HAZE_VISIBILITY_M,
  conditionFromWeatherCode,
  isCurrentReading,
  nextReadingAt,
  timeOfDayAt,
  WeatherConditionSchema,
  WeatherReadingSchema,
  formatDegrees,
  DEGREE_RING,
  WeatherSchema,
  TimeOfDaySchema,
  isOvercast,
  weatherLabel,
  weatherVariantName,
} from "../weather";

describe("WeatherConditionSchema", () => {
  it("accepts every condition the Figma component set draws", () => {
    for (const condition of WEATHER_CONDITIONS) {
      expect(WeatherConditionSchema.safeParse(condition).success).toBe(true);
    }
  });

  it("rejects a condition the graphic has no layers for", () => {
    expect(WeatherConditionSchema.safeParse("hail").success).toBe(false);
  });
});

describe("TimeOfDaySchema", () => {
  it("accepts day and night", () => {
    expect(TimeOfDaySchema.safeParse("day").success).toBe(true);
    expect(TimeOfDaySchema.safeParse("night").success).toBe(true);
  });

  it("rejects Figma's 'anytime' — that is a property of the CONDITION", () => {
    expect(TimeOfDaySchema.safeParse("anytime").success).toBe(false);
  });
});

describe("WeatherSchema", () => {
  it("defaults an unstated time to day", () => {
    const parsed = WeatherSchema.parse({ condition: "cloudy" });
    expect(parsed).toEqual({ condition: "cloudy", time: "day" });
  });

  it("keeps a stated time on an overcast condition", () => {
    expect(WeatherSchema.parse({ condition: "rain", time: "night" })).toEqual({
      condition: "rain",
      time: "night",
    });
  });
});

describe("isOvercast", () => {
  it("is true for the three conditions Figma draws as Time=Anytime", () => {
    expect(isOvercast("rain")).toBe(true);
    expect(isOvercast("thundershower")).toBe(true);
    expect(isOvercast("snow")).toBe(true);
  });

  it("is false for every condition that shows a sun or a moon", () => {
    expect(isOvercast("clear")).toBe(false);
    expect(isOvercast("cloudy")).toBe(false);
    expect(isOvercast("haze")).toBe(false);
    expect(isOvercast("fog")).toBe(false);
  });
});

describe("weatherVariantName", () => {
  it("names the Figma variant a sun-bearing condition resolves to", () => {
    expect(weatherVariantName("cloudy", "night")).toBe(
      "Weather=Cloudy, Time=Night",
    );
    expect(weatherVariantName("fog", "day")).toBe("Weather=Fog, Time=Day");
  });

  it("collapses an overcast condition onto its single Anytime variant", () => {
    expect(weatherVariantName("rain", "night")).toBe(
      "Weather=Rain, Time=Anytime",
    );
    expect(weatherVariantName("thundershower", "day")).toBe(
      "Weather=Thundershower, Time=Anytime",
    );
  });
});

describe("weatherLabel", () => {
  it("names the condition and nothing else", () => {
    expect(weatherLabel("clear")).toBe("Clear");
    expect(weatherLabel("haze")).toBe("Haze");
    expect(weatherLabel("thundershower")).toBe("Thundershower");
  });

  it("has a name for every condition", () => {
    for (const condition of WEATHER_CONDITIONS) {
      expect(weatherLabel(condition).length).toBeGreaterThan(0);
    }
  });
});

describe("conditionFromWeatherCode", () => {
  it("maps every WMO code Open-Meteo emits onto a drawing", () => {
    // The API's full documented list, not a sample: a missing case silently draws the wrong sky.
    const codes = [
      0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75,
      77, 80, 81, 82, 85, 86, 95, 96, 99,
    ];
    for (const code of codes) {
      expect(
        WEATHER_CONDITIONS,
        `code ${code} has no drawing`,
      ).toContain(conditionFromWeatherCode(code));
    }
  });

  it("reads an open sky as clear and a closing one as cloudy", () => {
    expect(conditionFromWeatherCode(0)).toBe("clear");
    expect(conditionFromWeatherCode(1)).toBe("clear");
    expect(conditionFromWeatherCode(2)).toBe("cloudy");
    expect(conditionFromWeatherCode(3)).toBe("cloudy");
  });

  it("draws both of the fog codes as fog", () => {
    expect(conditionFromWeatherCode(45)).toBe("fog");
    expect(conditionFromWeatherCode(48)).toBe("fog");
  });

  it("collapses drizzle, rain and rain showers onto the one rain drawing", () => {
    for (const code of [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82]) {
      expect(conditionFromWeatherCode(code), `code ${code}`).toBe("rain");
    }
  });

  it("collapses snowfall, grains and snow showers onto the one snow drawing", () => {
    for (const code of [71, 73, 75, 77, 85, 86]) {
      expect(conditionFromWeatherCode(code), `code ${code}`).toBe("snow");
    }
  });

  it("draws every thunderstorm, hail or not, as a thundershower", () => {
    for (const code of [95, 96, 99]) {
      expect(conditionFromWeatherCode(code), `code ${code}`).toBe(
        "thundershower",
      );
    }
  });

  it("falls back to clear for a code the API has never documented", () => {
    expect(conditionFromWeatherCode(7)).toBe("clear");
    expect(conditionFromWeatherCode(-1)).toBe("clear");
  });
});

describe("conditionFromWeatherCode — haze", () => {
  it("reads a short view under an open sky as haze", () => {
    for (const code of [0, 1, 2, 3]) {
      expect(conditionFromWeatherCode(code, 3000), `code ${code}`).toBe("haze");
    }
  });

  it("leaves a long view alone", () => {
    expect(conditionFromWeatherCode(0, 18640)).toBe("clear");
    expect(conditionFromWeatherCode(3, 18640)).toBe("cloudy");
  });

  it("takes the threshold as the first CLEAR reading, not the last hazy one", () => {
    expect(conditionFromWeatherCode(0, HAZE_VISIBILITY_M - 1)).toBe("haze");
    expect(conditionFromWeatherCode(0, HAZE_VISIBILITY_M)).toBe("clear");
  });

  it("never talks a reported condition down to haze", () => {
    expect(conditionFromWeatherCode(45, 200)).toBe("fog");
    expect(conditionFromWeatherCode(65, 800)).toBe("rain");
    expect(conditionFromWeatherCode(95, 900)).toBe("thundershower");
    expect(conditionFromWeatherCode(75, 400)).toBe("snow");
  });

  it("stays on the code when visibility is missing", () => {
    expect(conditionFromWeatherCode(0, undefined)).toBe("clear");
    expect(conditionFromWeatherCode(3, undefined)).toBe("cloudy");
  });
});

describe("timeOfDayAt", () => {
  // Toronto, 26 and 27 December.
  const daylight = [
    { sunrise: Date.parse("2026-12-26T12:50:00Z"), sunset: Date.parse("2026-12-26T21:46:00Z") },
    { sunrise: Date.parse("2026-12-27T12:50:00Z"), sunset: Date.parse("2026-12-27T21:47:00Z") },
  ];

  it.each([
    ["before sunrise", "2026-12-26T12:49:59Z", "night"],
    ["at sunrise", "2026-12-26T12:50:00Z", "day"],
    ["just before sunset", "2026-12-26T21:45:59Z", "day"],
    ["at sunset", "2026-12-26T21:46:00Z", "night"],
    ["in the evening", "2026-12-27T01:42:00Z", "night"],
    ["the next morning", "2026-12-27T13:00:00Z", "day"],
  ])("tells day from night %s", (_, at, time) => {
    expect(timeOfDayAt(daylight, Date.parse(at))).toBe(time);
  });
});

describe("the age of a reading", () => {
  const at = (time: string) => Date.parse(`2026-12-26T${time}Z`);

  it("is current until the next quarter hour starts", () => {
    expect(isCurrentReading({ readAt: at("15:30:00") }, at("15:44:59"))).toBe(true);
    expect(isCurrentReading({ readAt: at("15:30:00") }, at("15:45:00"))).toBe(false);
  });

  it("is due again on the quarter hour", () => {
    expect(nextReadingAt(at("15:43:20"))).toBe(at("15:45:00"));
    expect(nextReadingAt(at("15:45:00"))).toBe(at("16:00:00"));
  });
});

describe("WeatherReadingSchema", () => {
  const reading = {
    condition: "cloudy",
    readAt: 1798299900000,
    daylight: [{ sunrise: 1798289400000, sunset: 1798321560000 }],
    temperatureC: 22.6,
    place: "Toronto",
    timeZone: "America/Toronto",
  };

  it("accepts a complete reading", () => {
    expect(WeatherReadingSchema.parse(reading)).toEqual(reading);
  });

  it("rejects a reading with no place to attach it to", () => {
    expect(
      WeatherReadingSchema.safeParse({ ...reading, place: "" }).success,
    ).toBe(false);
  });

  it("rejects a temperature that arrived as a string", () => {
    expect(
      WeatherReadingSchema.safeParse({ ...reading, temperatureC: "22.6" })
        .success,
    ).toBe(false);
  });
});

describe("formatDegrees", () => {
  it("rounds to whole degrees", () => {
    expect(formatDegrees(22.6)).toBe("23");
    expect(formatDegrees(22.4)).toBe("22");
  });

  it("keeps a negative reading negative", () => {
    expect(formatDegrees(-4.2)).toBe("-4");
  });

  it("never renders a signed zero", () => {
    expect(formatDegrees(-0.4)).toBe("0");
  });

  it("carries no ring of its own", () => {
    expect(formatDegrees(22.6)).not.toContain(DEGREE_RING);
  });

  it("still reads as a temperature once the two are put back together", () => {
    expect(`${formatDegrees(22.6)}${DEGREE_RING}`).toBe("23°");
  });
});
