import { linkCard } from "../../styled-system/recipes";
import { Typography } from "./ui/typography";
import { BackgroundEffectLayer } from "@/components/background-effect";
import { IconCubes } from "@/components/icon-cubes";
import { LazyMedia } from "@/components/lazy-media";
import { ScrimBlur } from "@/components/scrim-blur";
import { ShaderCover } from "@/components/shader-cover";
import { gridItemVars } from "@/utils/grid-item-vars";
import type { DemoFrameAspectRatio } from "@/utils/demo-frame-sizing";
import type { CoverIcon } from "@/domain/icon";
import type { LinkCardTone } from "@/domain/link-card";
import type { MediaNode } from "@/domain/nodes";
import type { ShaderPresetContent } from "@/domain/shader-preset";

export interface LinkCardProps {
  /** Absent renders a plain box, not an anchor with an empty href. */
  href?: string;
  title?: string;
  aspect: DemoFrameAspectRatio;
  /** A ceiling: CSS cuts it to the columns the grid has. */
  span?: number;
  /** Pre-formatted meta line above the title. */
  meta?: string;
  /** Accessible name for a card with no title; ignored when there is one. */
  label?: string;
  cover?: MediaNode | null;
  /** Plays in place of the pictures. */
  shader?: ShaderPresetContent | null;
  /** Played on cubes in place of the pictures, when there are any. */
  icons?: CoverIcon[];
  /** Defaults to whether there is a picture. */
  scrim?: boolean;
  /** Light or dark words and band; absent is light. */
  tone?: LinkCardTone;
  newTab?: boolean;
  /** False also takes the link out of the tab order. */
  interactive?: boolean;
  /** Fills its container's height instead of holding `aspect`, for a container that holds the shape. */
  stretch?: boolean;
  /** Square, edge to edge in a grid that draws the lines above and left of it. */
  tiled?: boolean;
}

export function LinkCard({
  href,
  title,
  aspect,
  span,
  meta,
  label,
  cover,
  shader,
  icons,
  scrim,
  tone,
  newTab = false,
  interactive = true,
  stretch = false,
  tiled = false,
}: LinkCardProps) {
  const styles = linkCard({ aspect, tone, stretch, tiled });

  const playsIcons = Boolean(icons?.length);
  const covered = Boolean(cover || shader || playsIcons);
  const captioned = Boolean(title || meta);
  const grounded = scrim ?? covered;

  return (
    // The aspect feeds both the recipe and the masonry vars, derived here so they never disagree.
    <a
      href={href}
      className={styles.root}
      style={gridItemVars(aspect, span)}
      aria-label={!title && label ? label : undefined}
      tabIndex={interactive ? undefined : -1}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      data-covered={covered ? "" : undefined}
    >
      {/* Decorative: the link is named by its words or `label`. */}
      <div className={styles.cover} role="presentation" aria-hidden="true">
        {icons && playsIcons ? (
          <IconCubes icons={icons} />
        ) : shader ? (
          <ShaderCover preset={shader} aspect={aspect} />
        ) : (
          <CardCover media={cover} styles={styles} />
        )}
      </div>
      {/* Frosting before wash: a backdrop filter only blurs what has painted beneath it. */}
      {(captioned || grounded) && (
        <div className={styles.scrim}>
          {grounded && (
            <>
              <ScrimBlur towards="top" />
              <div className={styles.wash} />
            </>
          )}
          {captioned && (
            <div className={styles.caption}>
              {meta && (
                <Typography tag="p" type="caption">
                  {meta}
                </Typography>
              )}
              {title && (
                <Typography tag="h2" type="bodyLarge">
                  {title}
                </Typography>
              )}
            </div>
          )}
        </div>
      )}
    </a>
  );
}

function CardCover({
  media,
  styles,
}: {
  media: MediaNode | null | undefined;
  styles: ReturnType<typeof linkCard>;
}) {
  if (!media) return null;
  return (
    <>
      {media.backgroundEffect && (
        <BackgroundEffectLayer
          lazy
          effect={media.backgroundEffect}
          className={styles.backgroundEffect}
        />
      )}
      <div className={styles.mediaFrame}>
        <LazyMedia
          src={media.src}
          alt=""
          kind={media.kind}
          className={styles.media}
          layout={media}
          poster={media.kind === "video" ? media.poster : undefined}
          width={media.width}
          height={media.height}
        />
      </div>
    </>
  );
}
