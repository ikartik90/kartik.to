import { WEATHER_LOCATION } from "@/data/weather-location";

/** The times of day the gradient hero has a glow for, each from its hour until the next one's; night runs past midnight. */
export const HOURS = [
  { id: "preDawn", label: "Pre-dawn", from: 5 },
  { id: "sunrise", label: "Sunrise", from: 8 },
  { id: "daytime", label: "Daytime", from: 11 },
  { id: "dusk", label: "Dusk", from: 16 },
  { id: "sunset", label: "Sunset", from: 20 },
  { id: "night", label: "Night", from: 23 },
] as const;

export type HeroHour = (typeof HOURS)[number]["id"];

const CLOCK = { timeZone: WEATHER_LOCATION.timeZone, hour: "numeric", hourCycle: "h23" } as const;

/** The time of day by the weather badge's clock, which the glow stands behind. */
export function hourAt(now: number): HeroHour {
  const hour = Number(new Intl.DateTimeFormat("en-US", CLOCK).format(now));
  return HOURS.findLast(({ from }) => hour >= from)?.id ?? "night";
}

/** At `?hero=gradient`, puts the gradient hero on before first paint, at `hourAt`'s time of day. As `LOOK_SCRIPT`, it asks only on a full load. */
export const HERO_SCRIPT = `(function(){try{if(new URLSearchParams(location.search).get('hero')!=='gradient')return;
var hour=+new Intl.DateTimeFormat('en-US',${JSON.stringify(CLOCK)}).format(Date.now()),id='night';
${JSON.stringify(HOURS.map(({ id, from }) => [from, id]))}.forEach(function(h){if(hour>=h[0])id=h[1]});
var d=document.documentElement.dataset;d.hour=id;d.hero='gradient'}catch(e){}})()`;
