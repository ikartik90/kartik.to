"use client";

import NextLink from "next/link";
import { css, cx } from "../../styled-system/css";
import ReturnIcon from "@/assets/icons/return.svg";
import { AUTHOR } from "@/data/site";
import { leaveByLink } from "@/utils/leave-link";
import { MenuButton } from "./menu-button";
import { Link } from "./ui/link";
import { Tooltip } from "./ui/tooltip";

const rowStyle = css({ display: "flex", alignItems: "center", gap: "xs" });

// Newline's look puts the row in one place on every page: the homepage's start edge. `100vw`, as a page with a
// scrollbar, one without and one beside a docked panel are of different widths.
const newlinePlace = {
  insetBlockStart: 0,
  insetInlineStart: "max(token(spacing.xxl), calc((100vw - token(sizes.homeShowcase)) / 2))",
  zIndex: 1,
};

// Against <body>, so it scrolls away with the page: no positioned ancestor may come between.
const pageStyle = css({
  position: "absolute",
  height: "token(spacing.5xl)",
  insetBlockStart: 0,
  insetInlineStart: "max(token(spacing.xxl), calc((100% - token(sizes.articleShowcase)) / 2))",
  zIndex: 1,
  _newline: newlinePlace,
});

// A cell of the playground's own bar in the current look.
const barStyle = css({ _newline: { position: "fixed", height: "token(spacing.5xl)", ...newlinePlace } });

const currentStyle = css({ _newline: { display: "none" } });
const returnStyle = css({ display: "none", _newline: { display: "block" } });

const nameStyle = css({
  display: "none",
  _newline: { display: "inline-block" },
  textStyle: "paragraph",
  fontFamily: "sans",
  color: "ink.title",
  whiteSpace: "nowrap",
});

/**
 * The top of every page: the menu. In Newline's look the site's name follows it on the homepage (`home`), and every
 * other page has a way back there instead. `inBar`: within a playground's fixed bar.
 */
export function SiteHeading({
  home = false,
  inBar = false,
  className,
}: {
  home?: boolean;
  inBar?: boolean;
  className?: string;
}) {
  return (
    // The outer box keeps the bar's cell when the row leaves the flow.
    <div data-site-heading>
      <div className={cx(rowStyle, inBar ? barStyle : pageStyle)}>
        {home ? (
          <>
            <MenuButton className={className} />
            <NextLink href="/" className={cx(nameStyle, className)}>
              {AUTHOR.name}
            </NextLink>
          </>
        ) : (
          <>
            <div className={currentStyle}>
              <MenuButton className={className} />
            </div>
            <div className={returnStyle}>
              <Link
                href="/"
                shape="circle"
                data-floating=""
                aria-label="Return to homepage"
                onClick={(event) => leaveByLink(event)}
                className={className}
              >
                <ReturnIcon />
                <Link.Tooltip>
                  <Tooltip.Text>Return to homepage</Tooltip.Text>
                </Link.Tooltip>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
