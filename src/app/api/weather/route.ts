import { getCurrentWeather } from "@/lib/weather";

// Public: the weather where the author is, for the badge at the top of every page.

// As long as the service itself takes to have a new reading, then a while more as the next is fetched.
const KEPT = "public, s-maxage=900, stale-while-revalidate=900";

export async function GET() {
  const reading = await getCurrentWeather();
  return Response.json(reading, {
    headers: { "Cache-Control": reading ? KEPT : "no-store" },
  });
}
