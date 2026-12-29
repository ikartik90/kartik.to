// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { subscribeCommandPalette } from "@/utils/command-palette-channel";
import { SiteHeading } from "../site-heading";

const hiddenInNewline = (el: Element) => el.closest('[class*="newline:d_none"]') !== null;

describe("SiteHeading", () => {
  afterEach(cleanup);

  describe("on the homepage", () => {
    it("writes the site's name in plain text", () => {
      render(<SiteHeading home />);
      const name = screen.getByRole("link", { name: "Kartik Iyer" });
      expect(name.textContent).toBe("Kartik Iyer");
      expect(name.querySelector("svg, img")).toBeNull();
      expect(name.getAttribute("href")).toBe("/");
    });

    it("puts the menu to the left of the name, opening the command palette", () => {
      const open = vi.fn();
      const stop = subscribeCommandPalette(open);
      render(<SiteHeading home />);
      const menu = screen.getByRole("button", { name: "Menu" });
      expect(hiddenInNewline(menu)).toBe(false);
      const name = screen.getByRole("link", { name: "Kartik Iyer" });
      expect(menu.compareDocumentPosition(name) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      fireEvent.click(menu);
      expect(open).toHaveBeenCalledTimes(1);
      stop();
    });

    it("leaves the shortcut unwritten in Newline's look, where the name follows the menu", () => {
      render(<SiteHeading home />);
      expect(hiddenInNewline(document.querySelector("kbd")!)).toBe(true);
    });
  });

  describe("on every other page", () => {
    it("is a way back to the homepage alone, without the name", () => {
      render(<SiteHeading />);
      expect(screen.queryByText("Kartik Iyer")).toBeNull();
      const back = screen.getByRole("link", { name: "Return to homepage" });
      expect(back.getAttribute("href")).toBe("/");
      expect(back.querySelector("svg")).not.toBeNull();
      expect(hiddenInNewline(back)).toBe(false);
    });

    it("keeps the menu to the current look", () => {
      render(<SiteHeading />);
      expect(hiddenInNewline(screen.getByRole("button", { name: "Menu" }))).toBe(true);
    });
  });
});
