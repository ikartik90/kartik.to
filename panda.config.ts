import { defineConfig } from "@pandacss/dev";
import {
  BOTTOM_SHEET_QUERY,
  HAS_CURSOR_QUERY,
  NARROW_RAIL_QUERY,
} from "./src/data/media-queries";
import { recipes, slotRecipes } from "./src/components/ui/recipes";
import { keyframes } from "./src/data/theme/keyframes";
import { LEVELS } from "./src/data/theme/levels";
import { LOOK_CONDITIONS } from "./src/data/theme/looks";
import { RADIUS_UTILITIES } from "./src/data/theme/radius";
import { semanticTokens } from "./src/data/theme/semantic-tokens";
import { textStyles } from "./src/data/theme/text-styles";
import { tokens } from "./src/data/theme/tokens";

export default defineConfig({
  presets: [],
  preflight: true,

  include: ["./src/**/*.{js,jsx,ts,tsx}", "./pages/**/*.{js,jsx,ts,tsx}"],
  exclude: [],

  conditions: {
    extend: {
      starting: "@starting-style",
      ...LOOK_CONDITIONS,
      // Queries shared with JS are imported so the stylesheet and the script cannot drift.
      hasCursor: `@media ${HAS_CURSOR_QUERY}`,
      bottomSheet: `@media ${BOTTOM_SHEET_QUERY}`,
      narrowRail: `@media ${NARROW_RAIL_QUERY}`,
      demoFrameNarrow: "@container demoFrame (max-width: 760px)",
      demoFrameCompact: "@container demoFrame (max-width: 535px)",
      // 2 × the calendar's 208px + the 32px gap: where the form's columns already wrap.
      shiftFormStacked: "@container shiftForm (max-width: 448px)",
      // The 640px text column + 2 × (84px of buttons + 20px clear): narrower, floating buttons would reach the text.
      carouselStacked: "@container carousel (max-width: 847px)",
    },
  },

  theme: {
    breakpoints: {
      md: "820px",
      lg: "1200px",
      xl: "1280px",
    },

    extend: {
      tokens,
      containerNames: ["demoFrame", "projectsGrid", "shiftForm", "carousel"],
      semanticTokens,
      keyframes,
      recipes,
      slotRecipes,
      textStyles,
    },
  },

  utilities: {
    extend: {
      level: {
        className: "level",
        values: Object.keys(LEVELS),
        transform: (value: keyof typeof LEVELS) => LEVELS[value],
      },
      ...RADIUS_UTILITIES,
    },
  },

  // Panda's focus ring falls back to a hardcoded blue unless this is set.
  globalCss: {
    // `only` also keeps a browser from darkening the page itself.
    html: { colorScheme: "only light" },
    ":root": {
      "--corner-shape": "round",
      // Of a radius, the circular arc that looks like it: for clips, which are always cut circular.
      "--corner-arc": "1",
      "--global-color-focus-ring": "var(--colors-outline-focus)",
    },
    '[data-look="newline"]': { "--corner-shape": "squircle", "--corner-arc": "0.6" },
    // A circular arc reads rounder than a squircle of the same radius: 0.6 of it looks alike.
    "@supports not (corner-shape: squircle)": {
      '[data-look="newline"]': {
        "--corner-arc": "1",
        "--radii-xs": "1px",
        "--radii-sm": "2px",
        "--radii-md": "5px",
        "--radii-lg": "7px",
        "--radii-xl": "10px",
        "--radii-xxl": "12px",
        "--radii-3xl": "17px",
      },
    },
    // Stops iOS anchoring a text selection on a dragged sheet's header.
    "[data-sheet-grip]": {
      _bottomSheet: {
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTouchCallout: "none",
      },
    },
    "[data-media-pending]": {
      backgroundColor: "var(--colors-bg-sheet)",
      backgroundImage:
        "linear-gradient(90deg, transparent 0%, transparent 35%, color-mix(in srgb, var(--colors-bg-canvas) 70%, transparent) 50%, transparent 65%, transparent 100%)",
      backgroundSize: "200% 100%",
      animation: "wireframeShimmer 1.6s ease-in-out infinite",
    },
    "@media (prefers-reduced-motion: reduce)": {
      "[data-media-pending]": { animation: "none" },
    },
  },

  outdir: "styled-system",
});
