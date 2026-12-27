"use client";

import { css, cx } from "../../styled-system/css";
import { useCurrentWeather } from "@/hooks/use-current-weather";
import { useLocalTime } from "@/hooks/use-local-time";
import { useMinute } from "@/hooks/use-minute";
import { DEGREE_RING, formatDegrees, timeOfDayAt, weatherLabel } from "@/domain/weather";
import { useActionTooltip } from "./ui/action";
import { Tooltip } from "./ui/tooltip";
import { WeatherGraphic } from "./weather-graphic";

// As tall as a circle icon button, the drawing filling a square of that size.
const badgeStyle = css({
  display: "flex",
  alignItems: "center",
  gap: "md",
  flexShrink: 0,
  height: "token(spacing.4xl)",
  whiteSpace: "nowrap",
  color: "ink.body",
});

const wordsStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-end",
});

// Both leadings are cut to the letters, so the two lines read as one reading.
const placeStyle = css({ textStyle: "sidenote", lineHeight: "1.2" });
// A playground card's heading (`LinkCard`).
const temperatureStyle = css({ textStyle: "bodyLarge", lineHeight: "1.2" });

// The page's own colour, feathered: what scrolls under a fixed bar would show through the words.
const backedStyle = css({
  borderRadius: "button",
  backgroundColor: "bg.canvas",
  boxShadow: "0 0 token(spacing.md) token(spacing.sm) token(colors.bg.canvas)",
});

const drawingFrameStyle = css({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  width: "token(spacing.4xl)",
  height: "token(spacing.4xl)",
});

// Past its frame on every side, since about half the drawing is clear margin.
const drawingStyle = css({
  flexShrink: 0,
  width: "calc(1.7 * token(spacing.4xl))",
  pointerEvents: "none",
});

interface WeatherBadgeProps {
  className?: string;
  /** For a bar the page scrolls under. */
  backed?: boolean;
}

export function WeatherBadge({ className, backed = false }: WeatherBadgeProps) {
  const reading = useCurrentWeather();
  const now = useMinute();
  const time = useLocalTime(reading?.timeZone);
  const degrees = reading && `${formatDegrees(reading.temperatureC)}${DEGREE_RING}C`;
  const sky = reading && `${degrees}, ${weatherLabel(reading.condition).toLowerCase()}`;
  const { tooltipNode, show, hide } = useActionTooltip(
    reading && (
      <Tooltip>
        <Tooltip.Text>{`${reading.place}, ${sky}`}</Tooltip.Text>
      </Tooltip>
    ),
  );

  if (!reading || now === null) return null;

  return (
    <>
      <div
        role="img"
        aria-label={`Weather in ${reading.place} at ${time}: ${sky}`}
        className={cx(badgeStyle, backed && backedStyle, className)}
        onPointerEnter={show}
        onPointerLeave={hide}
      >
        <span className={wordsStyle}>
          <span className={placeStyle}>{reading.place}</span>
          <span className={temperatureStyle}>{`${time} · ${degrees}`}</span>
        </span>
        <span className={drawingFrameStyle}>
          <span className={drawingStyle}>
            <WeatherGraphic
              condition={reading.condition}
              time={timeOfDayAt(reading.daylight, now)}
              label={null}
            />
          </span>
        </span>
      </div>
      {tooltipNode}
    </>
  );
}
