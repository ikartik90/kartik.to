"use client";

import { css, cx } from "../../styled-system/css";
import { useCurrentWeather } from "@/hooks/use-current-weather";
import { DEGREE_RING, formatDegrees, weatherLabel } from "@/domain/weather";
import { useActionTooltip } from "./ui/action";
import { Tooltip } from "./ui/tooltip";
import { WeatherGraphic } from "./weather-graphic";

// As large as a circle icon button, whatever the reading.
const badgeStyle = css({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  flexShrink: 0,
  width: "token(spacing.4xl)",
  height: "token(spacing.4xl)",
  // The largest the place's name can be and stay within the width.
  fontSize: "10px",
  lineHeight: "1.2",
  whiteSpace: "nowrap",
  color: "ink.body",
});

// The page's own colour, feathered: what scrolls under a fixed bar would show through the words.
const backedStyle = css({
  borderRadius: "toolbar",
  backgroundColor: "bg.canvas",
  boxShadow: "0 0 token(spacing.md) token(spacing.sm) token(colors.bg.canvas)",
});

const skyStyle = css({ display: "flex", alignItems: "center" });

const drawingStyle = css({
  flexShrink: 0,
  width: "token(spacing.xxl)",
  // The drawing has a clear margin of its own.
  marginInlineStart: "calc(-1 * token(spacing.xs))",
});

interface WeatherBadgeProps {
  className?: string;
  /** For a bar the page scrolls under. */
  backed?: boolean;
}

export function WeatherBadge({ className, backed = false }: WeatherBadgeProps) {
  const reading = useCurrentWeather();
  const degrees = reading && `${formatDegrees(reading.temperatureC)}${DEGREE_RING}`;
  const sky = reading && `${degrees}C, ${weatherLabel(reading.condition).toLowerCase()}`;
  const { tooltipNode, show, hide } = useActionTooltip(
    reading && (
      <Tooltip>
        <Tooltip.Text>{`${reading.place}, ${sky}`}</Tooltip.Text>
      </Tooltip>
    ),
  );

  if (!reading) return null;

  return (
    <>
      <div
        role="img"
        aria-label={`Weather in ${reading.place}: ${sky}`}
        className={cx(badgeStyle, backed && backedStyle, className)}
        onPointerEnter={show}
        onPointerLeave={hide}
      >
        <span className={skyStyle}>
          <span className={drawingStyle}>
            <WeatherGraphic condition={reading.condition} time={reading.time} label={null} />
          </span>
          {degrees}
        </span>
        <span>{reading.place}</span>
      </div>
      {tooltipNode}
    </>
  );
}
