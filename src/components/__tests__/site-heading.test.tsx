// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { subscribeCommandPalette } from "@/utils/command-palette-channel";
import { SiteHeading } from "../site-heading";

describe("SiteHeading", () => {
  afterEach(cleanup);

  it("writes the site's name in plain text, leading home as a logo would", () => {
    render(<SiteHeading />);
    const name = screen.getByRole("link", { name: "Kartik Iyer" });
    expect(name.textContent).toBe("Kartik Iyer");
    expect(name.querySelector("svg, img")).toBeNull();
    expect(name.getAttribute("href")).toBe("/");
  });

  it("puts the menu to the left of the name, opening the command palette", () => {
    const open = vi.fn();
    const stop = subscribeCommandPalette(open);
    render(<SiteHeading />);
    const menu = screen.getByRole("button", { name: "Menu" });
    expect(menu.closest('[class*="newline:d_none"]')).toBeNull();
    const name = screen.getByRole("link", { name: "Kartik Iyer" });
    expect(menu.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(menu);
    expect(open).toHaveBeenCalledTimes(1);
    stop();
  });

  it("leaves the shortcut unwritten in Newline's look, where the name follows the menu", () => {
    render(<SiteHeading />);
    expect(document.querySelector("kbd")!.className).toContain("newline:d_none");
  });
});
