"use client";

import { useEffect, useState } from "react";

const MINUTE_MS = 60_000;

/** The time now in a zone, "10:43 AM", kept to the minute. For what is drawn after hydration: a server's minute may differ. */
export function useLocalTime(timeZone: string | undefined): string {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    // Each minute from the clock itself, so a timer a sleeping tab held back sets the rest right.
    const tick = () => {
      timer = setTimeout(() => {
        setNow(Date.now());
        tick();
      }, MINUTE_MS - (Date.now() % MINUTE_MS));
    };
    tick();
    return () => clearTimeout(timer);
  }, []);

  return new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" })
    .format(now)
    // Some browsers write a narrow space, which the site's fonts don't have.
    .replace(/\s/g, " ");
}
