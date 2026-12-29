"use client";

import NextLink from "next/link";
import { css, cx } from "../../styled-system/css";
import { AUTHOR } from "@/data/site";
import { leaveByLink } from "@/utils/leave-link";
import { MenuButton } from "./menu-button";

const menuStyle = css({ _newline: { display: "none" } });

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

/** The top of every page: the site's name in Newline's look, where a logo would be, and the menu in the current one. */
export function SiteHeading({ className }: { className?: string }) {
  return (
    <div data-site-heading>
      <div className={menuStyle}>
        <MenuButton className={className} />
      </div>
      <NextLink href="/" onClick={(event) => leaveByLink(event)} className={cx(nameStyle, className)}>
        {AUTHOR.name}
      </NextLink>
    </div>
  );
}
