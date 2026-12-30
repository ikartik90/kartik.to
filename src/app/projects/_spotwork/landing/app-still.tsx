"use client";

import { useEffect, useState } from "react";
import { css, cx } from "../../../../../styled-system/css";
import { useReducedMotion } from "@/components/shaders/use-shader-policy";
import small from "./stills/design-system-640.avif";
import medium from "./stills/design-system-1040.avif";
import large from "./stills/design-system-1440.avif";
import huge from "./stills/design-system-2080.avif";

// The first card's app as it first draws, a picture in the server's page, so its screen is never blank while the app's
// code is on its way. Drawn by `scripts/bake-landing-art.ts`; bake it again when the design system's overview changes.

// Their widths by hand: the build can't read an AVIF's.
const SRC_SET = [`${small.src} 640w`, `${medium.src} 1040w`, `${large.src} 1440w`, `${huge.src} 2080w`].join(", ");
// The share of the window the monitor's screen takes, up to its widest.
const SIZES = "(min-width: 1960px) 1373px, 70vw";
const FADE_MS = 200;

const stillStyle = css({
  position: "absolute",
  inset: 0,
  zIndex: 1,
  width: "token(spacing.full)",
  height: "token(spacing.full)",
  pointerEvents: "none",
  transition: `opacity ${FADE_MS}ms linear`,
  "&[data-lifted]": { opacity: 0 },
});

/** The still over the app's window until the app is `shown`; the theme's class (`className`) gives its colour. */
export function AppStill({ shown, className }: { shown: boolean; className?: string }) {
  const [lifted, setLifted] = useState(shown);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!shown) return;
    const timer = setTimeout(() => setLifted(true), reduced ? 0 : FADE_MS);
    return () => clearTimeout(timer);
  }, [shown, reduced]);
  if (lifted) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
    <img
      src={medium.src}
      srcSet={SRC_SET}
      sizes={SIZES}
      alt=""
      fetchPriority="high"
      className={cx(className, stillStyle)}
      data-app-still=""
      data-lifted={shown ? "" : undefined}
    />
  );
}
