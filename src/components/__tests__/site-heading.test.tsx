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

  it("opens the command palette from the search a phone has in place of the rail", () => {
    const open = vi.fn();
    const stop = subscribeCommandPalette(open);
    render(<SiteHeading />);
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(open).toHaveBeenCalledTimes(1);
    stop();
  });
});
