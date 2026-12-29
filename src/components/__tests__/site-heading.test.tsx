// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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

  it("offers no way to the command palette but the current look's menu, which Newline's hides", () => {
    render(<SiteHeading />);
    const menu = screen.getByRole("button");
    expect(menu.getAttribute("aria-label")).toBe("Menu");
    expect(menu.closest('[class*="newline:d_none"]')).not.toBeNull();
  });
});
