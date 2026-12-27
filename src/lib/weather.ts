import { z } from "zod";
import { WEATHER_LOCATION } from "@/data/weather-location";
import {
  conditionFromWeatherCode,
  type WeatherReading,
} from "@/domain/weather";

// Current weather from Open-Meteo. Returns null and never throws: a failure costs the widget, not the page.

const ENDPOINT = "https://api.open-meteo.com/v1/forecast";

/** `visibility` isn't shown; it infers haze, which has no weather code. */
const CURRENT_FIELDS = [
  "temperature_2m",
  "weather_code",
  "visibility",
] as const;

/** For a page that is kept: a stale one is still handed out first, so the browser asks for a fresh one. */
const REVALIDATE_SECONDS = 900;

/** Times are in seconds. */
const OpenMeteoSchema = z.object({
  current: z.object({
    temperature_2m: z.number(),
    time: z.number(),
    weather_code: z.number(),
    visibility: z.number().optional(),
  }),
  daily: z.object({
    sunrise: z.array(z.number()),
    sunset: z.array(z.number()),
  }),
});

function endpointUrl(): string {
  const url = new URL(ENDPOINT);
  url.searchParams.set("latitude", String(WEATHER_LOCATION.latitude));
  url.searchParams.set("longitude", String(WEATHER_LOCATION.longitude));
  url.searchParams.set("current", CURRENT_FIELDS.join(","));
  url.searchParams.set("daily", "sunrise,sunset");
  url.searchParams.set("forecast_days", "2");
  url.searchParams.set("timezone", WEATHER_LOCATION.timeZone);
  url.searchParams.set("timeformat", "unixtime");
  return url.toString();
}

/** `fresh` goes to the service every time, which would also make a page that asks for it dynamic. */
export async function getCurrentWeather({ fresh = false } = {}): Promise<WeatherReading | null> {
  try {
    const response = await fetch(
      endpointUrl(),
      fresh ? { cache: "no-store" } : { next: { revalidate: REVALIDATE_SECONDS } },
    );
    if (!response.ok) return null;

    const parsed = OpenMeteoSchema.safeParse(await response.json());
    if (!parsed.success) return null;

    const { current, daily } = parsed.data;
    const { temperature_2m, time, weather_code, visibility } = current;

    return {
      condition: conditionFromWeatherCode(weather_code, visibility),
      readAt: time * 1000,
      daylight: daily.sunrise.map((sunrise, day) => ({
        sunrise: sunrise * 1000,
        sunset: daily.sunset[day] * 1000,
      })),
      temperatureC: temperature_2m,
      place: WEATHER_LOCATION.place,
      timeZone: WEATHER_LOCATION.timeZone,
    };
  } catch {
    return null;
  }
}
