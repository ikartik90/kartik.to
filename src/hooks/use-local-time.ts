"use client";

import { useMinute } from "@/hooks/use-minute";

/** The time now in a zone, "10:43 AM", kept to the minute; empty until the browser's clock is read. */
export function useLocalTime(timeZone: string | undefined): string {
  const now = useMinute();
  if (now === null) return "";

  return new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" })
    .format(now)
    // Some browsers write a narrow space, which the site's fonts don't have.
    .replace(/\s/g, " ");
}
