"use client";

import { useEffect, useState } from "react";
import { WeatherReadingSchema, type WeatherReading } from "@/domain/weather";

/** How often the service has a new reading. */
const REFRESH_MS = 15 * 60_000;

// Shared by every page of a visit, so moving between them neither asks again nor blinks.
let latest: { reading: WeatherReading; at: number } | null = null;

async function askWeather(): Promise<WeatherReading | null> {
  if (latest && Date.now() - latest.at < REFRESH_MS) return latest.reading;
  try {
    const response = await fetch("/api/weather");
    if (!response.ok) return null;
    const reading = WeatherReadingSchema.nullable().parse(await response.json());
    if (reading) latest = { reading, at: Date.now() };
    return reading;
  } catch {
    return null;
  }
}

/** The author's weather, kept current while the page is open; `null` until there is a reading. */
export function useCurrentWeather(): WeatherReading | null {
  // Null on the server, and in a first client render too: nothing is remembered before one has asked.
  const [reading, setReading] = useState(() => latest?.reading ?? null);

  useEffect(() => {
    let left = false;
    const ask = async () => {
      const next = await askWeather();
      if (next && !left) setReading(next);
    };
    void ask();
    const timer = setInterval(ask, REFRESH_MS);
    return () => {
      left = true;
      clearInterval(timer);
    };
  }, []);

  return reading;
}
