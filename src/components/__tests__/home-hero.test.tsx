// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { RESUME_PATH } from "@/data/site-paths";
import { HomeHero } from "../home-hero";

afterEach(() => cleanup());

describe("HomeHero", () => {
  it("is the page's one heading, in three lines, with shorter ones for phones too narrow for them", () => {
    render(<HomeHero />);
    const heading = screen.getByRole("heading", { level: 1 });
    const wordings = [...heading.children].map((wording) => [...wording.children].map((line) => line.textContent));
    expect(wordings).toEqual([
      ["12 years of design craft", "and engineering know\u2011how", "for early\u2011stage product teams"],
      ["12 years of design craft and", "engineering know\u2011how", "for early\u2011stage teams"],
      ["12 years of design craft &", "engineering know\u2011how", "for early\u2011stage teams"],
    ]);
  });

  it("introduces Kartik in two paragraphs", () => {
    render(<HomeHero />);
    const section = screen.getByRole("region", { name: "Introduction" });
    const paragraphs = within(section)
      .getAllByText(/./, { selector: "p" })
      .map((p) => p.textContent);
    expect(paragraphs).toEqual([
      "I'm Kartik Iyer, a Toronto-based designer and builder.",
      "I thrive in environments of high agency, urgency, and uncertainty. I invest care into the details that make software feel considered.",
    ]);
  });

  it("keeps the two paragraphs to the current look: Newline's has the heading alone", () => {
    render(<HomeHero />);
    const lede = screen.getByText(/designer and builder/).closest('[class*="newline:d_none"]');
    expect(lede).not.toBeNull();
    expect(lede!.contains(screen.getByRole("heading", { level: 1 }))).toBe(false);
  });

  it("opens on the heading, with no badge over it", () => {
    render(<HomeHero />);
    expect(screen.queryByText("Available for work")).toBeNull();
    const words = screen.getByRole("heading", { level: 1 }).parentElement!;
    expect(words.firstElementChild).toBe(screen.getByRole("heading", { level: 1 }));
  });

  it("offers the resume under the heading, in a tab of its own and in Newline's look alone", () => {
    render(<HomeHero />);
    const resume = screen.getByRole("link");
    expect(resume.textContent).toBe("Get Resume");
    expect(resume.getAttribute("href")).toBe(RESUME_PATH);
    expect(resume.getAttribute("target")).toBe("_blank");
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading.compareDocumentPosition(resume) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(resume.closest('[class*="newline:d_flex"]')?.className).toContain("d_none");
  });

  it("holds the words alone, with no shader behind them", () => {
    render(<HomeHero />);
    const section = screen.getByRole("region", { name: "Introduction" });
    expect(section.children).toHaveLength(1);
    expect(section.firstElementChild?.querySelector("h1")).not.toBeNull();
  });

  it("opens the page: the heading at once, then the lede or the button in its place", () => {
    const { container } = render(<HomeHero />);
    const delay = (el: Element) => (el as HTMLElement).style.getPropertyValue("--opening-delay");
    const lines = [...container.querySelectorAll("[data-opening-line]")];
    expect(lines.map((line) => line.textContent?.slice(0, 24))).toEqual(["12 years of design craft"]);
    expect(lines.map((line) => delay(line))).toEqual(["0ms"]);
    const steps = [...container.querySelectorAll("[data-opening-step]")];
    const lede = screen.getByText("I'm Kartik Iyer, a Toronto-based designer and builder.").closest("[data-opening-step]")!;
    expect(steps).toEqual([lede, screen.getByRole("link").parentElement]);
    expect(steps.map((step) => delay(step))).toEqual(["150ms", "150ms"]);
  });

  it("keeps the line the lede measures against out of the accessibility tree", () => {
    render(<HomeHero />);
    const section = screen.getByRole("region", { name: "Introduction" });
    const hidden = section.querySelectorAll("[aria-hidden='true']");
    const text = [...hidden].map((el) => el.textContent).join("");
    expect(text).not.toMatch(/Kartik|Designer/);
    expect(within(section).getAllByRole("heading")).toHaveLength(1);
  });
});
