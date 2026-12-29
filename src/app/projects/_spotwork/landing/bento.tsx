"use client";

import { useCallback, useEffect, useRef, type CSSProperties } from "react";
import { css, cva, cx } from "../../../../../styled-system/css";
import { pageOpening } from "../../../../../styled-system/recipes";
import { useReducedMotion } from "@/components/shaders/use-shader-policy";
import { HERO_OPENING_LINES, HERO_OPENING_STEPS, openingStepDelay } from "@/data/page-opening";
import { projectCard, projectPath } from "@/data/project-cards";
import { useInView } from "@/hooks/use-in-view";
import { holdFirstFold } from "@/utils/first-fold";
import { BENTO_TILES, type BentoTile } from "./bento-tiles";
import { pressStyle } from "./landing-card";
import { useBentoScenes } from "./use-bento-scenes";
import { useCardPress } from "./use-card-press";

// The homepage's work under the hero, as a mosaic: a tile per feature of Spotwork's prototype, each playing a short loop
// of the prototype's own components and opening its project. Newline's look only.

const sectionStyle = css({
  display: "none",
  _newline: { display: "block" },
  width: "min(100%, token(sizes.articleShowcase))",
  marginInline: "auto",
  scrollMarginBlockStart: "5xl",
  containerType: "inline-size",
});

// By the mosaic's own width: two tiles across on a tablet, three on a laptop, four on a display.
const TWO_ACROSS = "@container (min-width: 600px)";
const THREE_ACROSS = "@container (min-width: 860px)";
const FOUR_ACROSS = "@container (min-width: 1440px)";

const gridStyle = css({
  "--bento-row": "22rem",
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gridAutoRows: "var(--bento-row)",
  gap: "lg",
  [TWO_ACROSS]: { gridTemplateColumns: "repeat(2, minmax(0, 1fr))" },
  [THREE_ACROSS]: { gridTemplateColumns: "repeat(3, minmax(0, 1fr))" },
  [FOUR_ACROSS]: { "--bento-row": "25rem", gridTemplateColumns: "repeat(4, minmax(0, 1fr))" },
});

const tileStyle = cva({
  base: {
    level: "1",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
    borderRadius: "xl",
    backgroundColor: "bg.sheet",
    transition: "transform 150ms cubic-bezier(0.4, 0, 0.2, 1)",
    "&:has(> a:active)": { transform: "scale(0.99)" },
  },
  variants: {
    span: {
      large: { gridRow: "span 2", [TWO_ACROSS]: { gridColumn: "span 2" } },
      wide: { [TWO_ACROSS]: { gridColumn: "span 2" } },
    },
  },
});

const wordsStyle = css({
  display: "flex",
  flexDirection: "column",
  padding: "xl",
  paddingBlockEnd: "lg",
});
const projectStyle = css({
  textStyle: "caption",
  color: "ink.paragraph",
  transition: "color 300ms ease",
  "a:is(:hover, :focus-visible) ~ * > &": { color: "ink.accent.default" },
});
const sentenceStyle = cva({
  base: { textWrap: "balance", color: "ink.title" },
  variants: {
    size: { small: { textStyle: "bodyLarge" }, large: { textStyle: "subheading", maxWidth: "24em" } },
  },
});

const stageStyle = css({
  position: "relative",
  flexGrow: 1,
  minHeight: 0,
  overflow: "hidden",
  borderEndStartRadius: "xl",
  borderEndEndRadius: "xl",
});
const arriveStyle = css({
  position: "absolute",
  inset: 0,
  transition: "opacity 400ms ease",
  _starting: { opacity: 0 },
});

function Tile({
  tile,
  scenes,
  paused,
  reduced,
  base,
  themeClassName,
  openingDelay,
  onOpen,
}: {
  tile: BentoTile;
  scenes: ReturnType<typeof useBentoScenes>;
  paused: boolean;
  reduced: boolean;
  base?: string;
  themeClassName?: string;
  openingDelay: number;
  onOpen: (project: string) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { enter: 0.4, exit: 0.2 });
  const press = useCardPress(() => onOpen(tile.project));
  const Scene = scenes?.SCENES[tile.scene];
  const title = projectCard(tile.project)?.title;
  const playing = seen && !paused;
  return (
    <div
      className={cx(tileStyle({ span: tile.span }), pageOpening({ part: "step" }))}
      style={{ "--opening-delay": `${openingDelay}ms` } as CSSProperties}
      data-sheet-card={tile.project}
    >
      <a
        href={projectPath(tile.project, base)}
        className={pressStyle}
        aria-label={`${title}: ${tile.sentence}`}
        aria-haspopup="dialog"
        onClick={press}
      />
      <div className={wordsStyle}>
        <span className={projectStyle}>{title}</span>
        <span className={sentenceStyle({ size: tile.span === "large" ? "large" : "small" })}>{tile.sentence}</span>
      </div>
      <div ref={stage} className={stageStyle} data-stage="" data-playing={playing && !reduced ? "" : undefined} aria-hidden inert>
        {Scene && (
          <div className={cx(themeClassName, arriveStyle)} style={{ background: "none" }}>
            <Scene playing={playing} reduced={reduced} />
          </div>
        )}
      </div>
    </div>
  );
}

// Past this, what waits on the tiles goes ahead without them.
const FIRST_FOLD_HOLD_MS = 15_000;

/** `paused`: while a project is open over the page. `base`: as for `projectPath`. `themeClassName`: Spotwork's, for the scenes. */
export function Bento({
  id,
  paused,
  base,
  themeClassName,
  onOpen,
}: {
  id?: string;
  paused: boolean;
  base?: string;
  themeClassName?: string;
  onOpen: (project: string) => void;
}) {
  const release = useRef<(() => void) | null>(null);
  useEffect(() => {
    release.current = holdFirstFold(FIRST_FOLD_HOLD_MS);
    return () => release.current?.();
  }, []);
  const scenes = useBentoScenes(useCallback(() => release.current?.(), []));
  const reduced = useReducedMotion();
  return (
    <section id={id} className={sectionStyle} aria-label="Work">
      <div className={gridStyle}>
        {BENTO_TILES.map((tile, i) => (
          <Tile
            key={tile.scene}
            tile={tile}
            scenes={scenes}
            paused={paused}
            reduced={reduced}
            base={base}
            themeClassName={themeClassName}
            openingDelay={openingStepDelay(HERO_OPENING_LINES, HERO_OPENING_STEPS + i)}
            onOpen={onOpen}
          />
        ))}
      </div>
    </section>
  );
}
