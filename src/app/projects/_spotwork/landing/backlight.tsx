import { css, cx } from "../../../../../styled-system/css";
import light from "./stills/backlight.webp";

const lightStyle = css({ width: "token(spacing.full)", height: "token(spacing.full)" });

/** The backlight behind the landing card's monitor, over the monitor's frame; drawn by `scripts/bake-landing-art.ts`. */
export function Backlight({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already the size it's scaled up from
    <img src={light.src} alt="" className={cx(lightStyle, className)} data-backlight="" />
  );
}
