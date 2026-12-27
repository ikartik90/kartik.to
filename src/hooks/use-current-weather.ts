"use client";

import { useEffect, useSyncExternalStore } from "react";
import { isCurrentReading, WeatherReadingSchema, type WeatherReading } from "@/domain/weather";
import { useMinute } from "@/hooks/use-minute";

// Shared by everything that shows the weather, so moving between pages neither asks again nor blinks.
let latest: WeatherReading | null = null;
let asking = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Keeps the last reading if there is no new one. */
async function askWeather(): Promise<void> {
  if (asking) return;
  asking = true;
  try {
    const response = await fetch("/api/weather", { cache: "no-store" });
    if (!response.ok) return;
    latest = WeatherReadingSchema.nullable().parse(await response.json()) ?? latest;
    listeners.forEach((listener) => listener());
  } catch {
    // Asked again within the minute.
  } finally {
    asking = false;
  }
}

/**
 * The author's weather, a new reading every quarter hour while the page is open.
 * `served` is one that came with the page, shown until there is a newer.
 */
export function useCurrentWeather(served: WeatherReading | null = null): WeatherReading | null {
  const now = useMinute();
  const asked = useSyncExternalStore(subscribe, () => latest, () => null);
  const reading = served && asked ? (asked.readAt >= served.readAt ? asked : served) : asked ?? served;
  const due = now !== null && !(reading && isCurrentReading(reading, now));

  // By the minute too, so a failure or a late reading is asked for again.
  useEffect(() => {
    if (due) void askWeather();
  }, [due, now]);

  return reading;
}
