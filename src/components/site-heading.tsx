"use client";

import NextLink from "next/link";
import { css, cx } from "../../styled-system/css";
import { AUTHOR } from "@/data/site";
import { leaveByLink } from "@/utils/leave-link";
import { MenuButton } from "./menu-button";

const rowStyle = css({ display: "flex", alignItems: "center", gap: "md" });

// The canvas behind it, soft at the edge, keeps the name readable where a playground's content passes under it.
const nameStyle = css({
  display: "none",
  _newline: { display: "inline-block" },
  textStyle: "paragraph",
  fontFamily: "sans",
  color: "ink.title",
  whiteSpace: "nowrap",
  bg: "bg.canvas",
  boxShadow: "0 0 8px 8px var(--colors-bg-canvas)",
  borderRadius: "sm",
  "&:focus-visible:is(html[data-keyboard-focus] *)": {
    boxShadow: "0 0 0 1.5px var(--colors-outline-focus), 0 0 8px 8px var(--colors-bg-canvas)",
  },
});

/** The top of every page: the menu, and in Newline's look the site's name after it, where a logo would be. */
export function SiteHeading({ className }: { className?: string }) {
  return (
    <div data-site-heading className={rowStyle}>
      <MenuButton className={className} />
      <NextLink href="/" onClick={(event) => leaveByLink(event)} className={cx(nameStyle, className)}>
        {AUTHOR.name}
      </NextLink>
    </div>
  );
}
