// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { subscribeCommandPalette } from "@/utils/command-palette-channel";
import { SiteRail } from "../site-rail";

const rail = () => screen.getByRole("navigation", { name: "Site" });

describe("SiteRail", () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
  });

  it("holds the search, the homepage's sections, then every profile by itself", () => {
    render(<SiteRail />);
    const controls = [...rail().querySelectorAll("button, a")];
    expect(controls.map((control) => [control.getAttribute("aria-label"), control.getAttribute("href")])).toEqual([
      ["Search", null],
      ["Projects", "/#work"],
      ["Playgrounds", "/#playgrounds"],
      ["Resume", "/resume/Shanker-Kartik-Iyer-Resume.pdf"],
      ["X", "https://twitter.com/ikartik90"],
      ["GitHub", "https://github.com/ikartik90"],
      ["LinkedIn", "https://linkedin.com/in/ikartik90"],
    ]);
  });

  it("opens the command palette from the search", () => {
    const open = vi.fn();
    const stop = subscribeCommandPalette(open);
    render(<SiteRail />);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(open).toHaveBeenCalledTimes(1);
    stop();
  });

  it("scrolls to a section that is on the page, and takes the focus there", () => {
    render(
      <>
        <SiteRail />
        <section id="work" />
      </>,
    );
    const section = document.getElementById("work")!;
    section.scrollIntoView = vi.fn();
    const followed = fireEvent.click(within(rail()).getByRole("link", { name: "Projects" }));
    expect(followed).toBe(false);
    expect(section.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    expect(document.activeElement).toBe(section);
  });

  it("leaves a press meant for a new tab to the browser", () => {
    render(
      <>
        <SiteRail />
        <section id="work" />
      </>,
    );
    const section = document.getElementById("work")!;
    section.scrollIntoView = vi.fn();
    fireEvent.click(within(rail()).getByRole("link", { name: "Projects" }), { metaKey: true });
    expect(section.scrollIntoView).not.toHaveBeenCalled();
  });

  it("opens the profiles in a new tab", () => {
    render(<SiteRail />);
    for (const name of ["Resume", "X", "GitHub", "LinkedIn"]) {
      expect(screen.getByRole("link", { name }).getAttribute("target")).toBe("_blank");
    }
  });
});
