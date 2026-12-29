"use client";

import { css } from "../../../../../styled-system/css";
import { noShowRisk } from "../dashboard";
import { PEOPLE, type Person } from "../data";
import { NoShowRisk } from "../risk-chart";
import type { Level } from "../risk-levels";
import { useBeats, useTween } from "./use-beats";

// What the homepage's risk tile plays: the prototype's own spider chart, going from one worker's no-show risk to the next's.

type SceneProps = { playing: boolean; reduced: boolean };

const centredStyle = css({
  position: "absolute",
  inset: 0,
  display: "flex",
  alignItems: "safe center",
  justifyContent: "center",
  "@container (max-width: 420px)": { "& > *": { zoom: "0.75" } },
  "@container (max-width: 330px)": { "& > *": { zoom: "0.6" } },
  "@container (min-width: 1440px)": { "& > *": { zoom: "1.25" } },
});

const RISK_BEATS = [2200, 2200, 2200];
const AT_RISK: Person[] = [PEOPLE.angel, PEOPLE.sikander, PEOPLE.brittany];
const riskStyle = css({
  width: "21.5rem",
  padding: "var(--sw-padding-xl)",
  borderRadius: "var(--sw-radius-md)",
  backgroundColor: "var(--sw-surface-default)",
  "& h3": { font: "var(--sw-text-style-8)!" },
  "& [role=img]": { paddingBlock: "1.75rem" },
});

export function RiskScene(props: SceneProps) {
  const beat = useBeats(RISK_BEATS, { ...props, still: 2 });
  const worker = AT_RISK[beat];
  const readings = noShowRisk(worker);
  const levels = useTween(
    readings.map((reading) => reading.level),
    800,
  );
  return (
    <div className={centredStyle}>
      <NoShowRisk
        className={riskStyle}
        name={worker.name}
        heading={worker.name}
        // Between two workers the levels are between steps, which only the drawing reads: the scene is hidden from the rest.
        readings={readings.map((reading, i) => ({ ...reading, level: levels[i] as Level }))}
      />
    </div>
  );
}
