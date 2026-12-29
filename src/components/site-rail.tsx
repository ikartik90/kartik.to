"use client";

import type { MouseEvent } from "react";
import { css } from "../../styled-system/css";
import ComponentIcon from "@/assets/icons/component.svg";
import SearchIcon from "@/assets/icons/search.svg";
import WorkIcon from "@/assets/icons/work.svg";
import { SITE_LINKS } from "@/data/site-links";
import { useShortcutLabel } from "@/hooks/use-shortcut-label";
import { openCommandPalette } from "@/utils/command-palette-channel";
import { leaveByLink } from "@/utils/leave-link";
import { isPlainClick } from "@/utils/plain-click";
import { Button } from "./ui/button";
import { Link } from "./ui/link";
import { Tooltip } from "./ui/tooltip";

// In Newline's look, on every page that carries the site's name (`SiteHeading`); globals.css insets the page by it. A
// phone has the search in the heading instead.
const railStyle = css({
  display: "none",
  "[data-look='newline']:has([data-site-heading]) &": { _siteRail: { display: "flex" } },
  position: "fixed",
  zIndex: 2,
  insetBlock: 0,
  insetInlineStart: 0,
  width: "token(sizes.siteRail)",
  flexDirection: "column",
  alignItems: "center",
  gap: "sm",
  // Centres the search on the header's row.
  paddingBlock: "calc((token(spacing.5xl) - token(spacing.4xl)) / 2)",
  overflowY: "auto",
  scrollbarWidth: "none",
  backgroundColor: "bg.canvas",
  borderInlineEndWidth: "token(borderWidths.divider)",
  borderInlineEndStyle: "solid",
  borderInlineEndColor: "border.divider",
  color: "ink.paragraph",
});

const itemStyle = css({
  flexShrink: 0,
  width: "token(spacing.4xl)",
  height: "token(spacing.4xl)",
  borderRadius: "roundButton",
});

const linksStyle = css({
  display: "flex",
  flexDirection: "column",
  gap: "sm",
  marginBlockStart: "auto",
});

const SECTIONS = [
  { id: "work", label: "Projects", Icon: WorkIcon },
  { id: "playgrounds", label: "Playgrounds", Icon: ComponentIcon },
];

/** Scrolls to a section that is on the page; from any other page the link goes to the homepage's. */
function scrollToSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
  const section = document.getElementById(id);
  if (!section) return leaveByLink(event);
  if (!isPlainClick(event)) return;
  event.preventDefault();
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  section.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
  section.tabIndex = -1;
  section.focus({ preventScroll: true });
}

/** The site's navigation down the left edge: the search, the homepage's sections, and the profiles at its foot. */
export function SiteRail() {
  const shortcut = useShortcutLabel("K");

  return (
    <nav aria-label="Site" data-site-rail className={railStyle}>
      <Button variant="icon" aria-label="Search" onClick={openCommandPalette} className={itemStyle}>
        <SearchIcon />
        <Button.Tooltip>
          <Tooltip.Text>Search</Tooltip.Text>
          <kbd>{shortcut}</kbd>
        </Button.Tooltip>
      </Button>
      {SECTIONS.map(({ id, label, Icon }) => (
        <Link
          key={id}
          variant="icon"
          href={`/#${id}`}
          aria-label={label}
          onClick={(event) => scrollToSection(event, id)}
          className={itemStyle}
        >
          <Icon />
          <Link.Tooltip>
            <Tooltip.Text>{label}</Tooltip.Text>
          </Link.Tooltip>
        </Link>
      ))}
      <div className={linksStyle}>
        {SITE_LINKS.map(({ label, href, Icon }) => (
          <Link key={label} variant="icon" href={href} target="_blank" aria-label={label} className={itemStyle}>
            <Icon />
            <Link.Tooltip>
              <Tooltip.Text>{label}</Tooltip.Text>
            </Link.Tooltip>
          </Link>
        ))}
      </div>
    </nav>
  );
}
