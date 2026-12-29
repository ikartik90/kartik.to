"use client";

import NextLink from "next/link";
import { css, cx } from "../../styled-system/css";
import SearchIcon from "@/assets/icons/search.svg";
import { AUTHOR } from "@/data/site";
import { openCommandPalette } from "@/utils/command-palette-channel";
import { leaveByLink } from "@/utils/leave-link";
import { MenuButton } from "./menu-button";
import { Button } from "./ui/button";

const menuStyle = css({ _newline: { display: "none" } });

const rowStyle = css({
  display: "none",
  _newline: { display: "flex" },
  alignItems: "center",
  justifyContent: "space-between",
});

// The canvas behind it, soft at the edge, keeps the name readable where a playground's content passes under it.
const nameStyle = css({
  textStyle: "bodyLarge",
  color: "ink.title",
  whiteSpace: "nowrap",
  bg: "bg.canvas",
  boxShadow: "0 0 8px 8px var(--colors-bg-canvas)",
  borderRadius: "sm",
  "&:focus-visible:is(html[data-keyboard-focus] *)": {
    boxShadow: "0 0 0 1.5px var(--colors-outline-focus), 0 0 8px 8px var(--colors-bg-canvas)",
  },
});

const searchStyle = css({ display: "none", _bottomSheet: { display: "inline-flex" } });

/**
 * The top of every page: in Newline's look the site's name, where a logo would be, and on a phone the search at the
 * row's other end; the menu in the current one. `className` goes on each, not on the row round them.
 */
export function SiteHeading({ className }: { className?: string }) {
  return (
    <div data-site-heading>
      <div className={menuStyle}>
        <MenuButton className={className} />
      </div>
      <div className={rowStyle}>
        <NextLink href="/" onClick={(event) => leaveByLink(event)} className={cx(nameStyle, className)}>
          {AUTHOR.name}
        </NextLink>
        <span className={searchStyle}>
          <Button
            variant="icon"
            shape="circle"
            floating
            aria-label="Search"
            onClick={openCommandPalette}
            className={className}
          >
            <SearchIcon />
          </Button>
        </span>
      </div>
    </div>
  );
}
