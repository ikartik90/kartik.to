import { isCurrentReading, nextReadingAt } from "@/domain/weather";
import { getCurrentWeather } from "@/lib/weather";

// Public: the weather where the author is, for the badge at the top of every page.

/** Until asking again is worthwhile, when the answer is missing or late. */
const RETRY_SECONDS = 60;

export async function GET() {
  const reading = await getCurrentWeather({ fresh: true });
  const now = Date.now();
  const kept =
    reading && isCurrentReading(reading, now)
      ? Math.ceil((nextReadingAt(now) - now) / 1000)
      : RETRY_SECONDS;

  // At the edge only, and never `stale-while-revalidate`, which hands out the old reading first.
  return Response.json(reading, {
    headers: { "Cache-Control": `public, max-age=0, s-maxage=${kept}` },
  });
}
