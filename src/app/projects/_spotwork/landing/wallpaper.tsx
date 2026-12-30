import type { StaticImageData } from "next/image";
import { css } from "../../../../../styled-system/css";
import activationHuge from "./wallpapers/activation-and-retention-2240.avif";
import activationLarge from "./wallpapers/activation-and-retention-1440.avif";
import activationSmall from "./wallpapers/activation-and-retention-800.avif";
import checkInsHuge from "./wallpapers/check-ins-2240.avif";
import checkInsLarge from "./wallpapers/check-ins-1440.avif";
import checkInsSmall from "./wallpapers/check-ins-800.avif";
import designSystemHuge from "./wallpapers/design-system-2240.avif";
import designSystemLarge from "./wallpapers/design-system-1440.avif";
import designSystemSmall from "./wallpapers/design-system-800.avif";
import tones from "./wallpapers/tones.json";

// The wallpaper a landing card's app sits on, one per project. Drawn by `scripts/generate-card-wallpapers.ts`, which
// also writes `tones.json`: each one's average colour, on the card until the picture is there.

const FILES: Record<string, [StaticImageData, StaticImageData, StaticImageData]> = {
  "design-system": [designSystemSmall, designSystemLarge, designSystemHuge],
  "check-ins": [checkInsSmall, checkInsLarge, checkInsHuge],
  "activation-and-retention": [activationSmall, activationLarge, activationHuge],
};

// As wide as the card, up to its widest.
const SIZES = "(min-width: 1280px) 1116px, 92vw";

const wallpaperStyle = css({
  position: "absolute",
  inset: 0,
  width: "token(spacing.full)",
  height: "token(spacing.full)",
  objectFit: "cover",
});

/** `first`: the page's first card, whose wallpaper is fetched ahead of the page's other pictures. */
export function Wallpaper({ project, first }: { project: string; first: boolean }) {
  const [small, large, huge] = FILES[project];
  return (
    // eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
    <img
      src={large.src}
      srcSet={`${small.src} 800w, ${large.src} 1440w, ${huge.src} 2240w`}
      sizes={SIZES}
      alt=""
      fetchPriority={first ? "high" : "low"}
      decoding="async"
      className={wallpaperStyle}
      style={{ backgroundColor: tones[project as keyof typeof tones] }}
      data-wallpaper={project}
    />
  );
}
