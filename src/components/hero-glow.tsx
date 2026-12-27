"use client";

import { useEffect, useState } from "react";
import { css, cx } from "../../styled-system/css";
import { toolbar } from "../../styled-system/recipes";
import { useMinute } from "@/hooks/use-minute";
import { HOURS, hourAt, type HeroHour } from "@/utils/hero-hour";
import { Button } from "./ui/button";
import { Tooltip } from "./ui/tooltip";

// From the page's top, over the header's 5xl and main's 3xl, down past main's gap to behind the project cards, which it
// fades out under. `main` insets the hero by xxl.
const glowStyle = css({
  display: "none",
  "[data-hero='gradient'] &": { display: "block" },
  position: "absolute",
  zIndex: -1,
  insetBlockStart: "calc(-1 * (token(spacing.5xl) + token(spacing.3xl)))",
  "--behind-cards": { base: "calc(2 * token(spacing.5xl))", md: "token(spacing.5xl)" },
  insetBlockEnd: "calc(-1 * (token(spacing.5xl) + var(--behind-cards)))",
  insetInline: "calc(-1 * token(spacing.xxl))",
  overflow: "hidden",
  pointerEvents: "none",
  maskImage: "linear-gradient(to top, transparent, black var(--behind-cards))",
});

// No narrower than an article, so a phone sees the middle of the glow and not a sliver.
const layerStyle = css({
  position: "absolute",
  insetBlock: 0,
  insetInline: "min(0px, (100% - token(sizes.articleShowcase)) / 2)",
  opacity: 0,
  transition: "opacity var(--hour-change)",
});

const LAYERS: Record<HeroHour, string> = {
  preDawn: css({ background: "bg.hour.preDawn", "[data-hour='preDawn'] &": { opacity: 1 } }),
  sunrise: css({ background: "bg.hour.sunrise", "[data-hour='sunrise'] &": { opacity: 1 } }),
  daytime: css({ background: "bg.hour.daytime", "[data-hour='daytime'] &": { opacity: 1 } }),
  dusk: css({ background: "bg.hour.dusk", "[data-hour='dusk'] &": { opacity: 1 } }),
  sunset: css({ background: "bg.hour.sunset", "[data-hour='sunset'] &": { opacity: 1 } }),
  night: css({ background: "bg.hour.night", "[data-hour='night'] &": { opacity: 1 } }),
};

const SWATCHES: Record<HeroHour, string> = {
  preDawn: css({ background: "bg.hour.preDawn" }),
  sunrise: css({ background: "bg.hour.sunrise" }),
  daytime: css({ background: "bg.hour.daytime" }),
  dusk: css({ background: "bg.hour.dusk" }),
  sunset: css({ background: "bg.hour.sunset" }),
  night: css({ background: "bg.hour.night" }),
};

// An xl under the words and on their column, in the clear ground over the cards, which so stand where they do under the
// plain hero. The hero ends at its words, or from md a 5xl below.
const pickerStyle = css({
  display: "none",
  "[data-hero='gradient'] &": { display: "flex" },
  position: "absolute",
  insetBlockEnd: {
    base: "calc(-1 * (token(spacing.xl) + token(sizes.toolbar)))",
    md: "calc(token(spacing.5xl) - token(spacing.xl) - token(sizes.toolbar))",
  },
  insetInlineStart: "max(0px, (100% - token(sizes.articleShowcase)) / 2)",
});

const swatchStyle = css({
  display: "block",
  width: "token(spacing.xxl)",
  height: "token(spacing.xxl)",
  borderRadius: "full",
});

/** The gradient hero's glow: a layer for each time of day, the one it is by the clock shown until another is picked. */
export function HeroGlow() {
  const now = useMinute();
  const [picked, setPicked] = useState<HeroHour | null>(null);
  const hour = picked ?? (now === null ? null : hourAt(now));

  // On the page's root, where the header reads it too.
  useEffect(() => {
    const { dataset } = document.documentElement;
    if (hour && dataset.hero) dataset.hour = hour;
  }, [hour]);

  return (
    <>
      <div aria-hidden className={glowStyle}>
        {HOURS.map(({ id }) => (
          <div key={id} className={cx(layerStyle, LAYERS[id])} />
        ))}
      </div>
      <div role="group" aria-label="Time of day" className={cx(toolbar(), pickerStyle)}>
        {HOURS.map(({ id, label }) => (
          <Button key={id} variant="icon" aria-label={label} aria-pressed={id === hour} onClick={() => setPicked(id)}>
            <span className={cx(swatchStyle, SWATCHES[id])} />
            <Button.Tooltip>
              <Tooltip.Text>{label}</Tooltip.Text>
            </Button.Tooltip>
          </Button>
        ))}
      </div>
    </>
  );
}
