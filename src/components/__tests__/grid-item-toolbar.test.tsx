// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GridItemToolbar } from "../grid-item-toolbar";

const handlers = () => ({
  onTogglePin: vi.fn(),
  onMoveBack: vi.fn(),
  onMoveForward: vi.fn(),
  onAddColumn: vi.fn(),
  onRemoveColumn: vi.fn(),
  onToggleProperties: vi.fn(),
});

const rail = () =>
  Array.from(screen.getByRole("toolbar").children).map((el) => {
    if (el.tagName === "BUTTON") return el.getAttribute("aria-label") ?? "?";
    // Child by child: the hint's two spans are adjacent, so `textContent` would read "Escto exit".
    const text = Array.from(el.childNodes)
      .map((node) => node.textContent?.trim())
      .filter(Boolean)
      .join(" ");
    return text ? text : "|";
  });

describe("GridItemToolbar", () => {
  afterEach(cleanup);

  it("offers pin and, once pinned, the two moves", () => {
    render(<GridItemToolbar pinned {...handlers()} />);
    expect(screen.getByRole("button", { name: /pin/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /move back/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /move forward/i })).toBeTruthy();
  });

  it("reports the pinned state on the pin control itself", () => {
    const { rerender } = render(
      <GridItemToolbar pinned={false} {...handlers()} />,
    );
    expect(
      screen.getByRole("button", { name: /pin/i }).getAttribute("aria-pressed"),
    ).toBe("false");

    rerender(<GridItemToolbar pinned {...handlers()} />);
    expect(
      screen.getByRole("button", { name: /pin/i }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("offers no moves until the card is pinned", () => {
    render(<GridItemToolbar pinned={false} {...handlers()} />);
    expect(screen.queryByRole("button", { name: /move back/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /move forward/i })).toBeNull();
    expect(screen.getAllByRole("button")).toHaveLength(4);
  });

  it("enables the moves once pinned", () => {
    render(<GridItemToolbar pinned {...handlers()} />);
    expect(
      screen.getByRole("button", { name: /move back/i }).hasAttribute("disabled"),
    ).toBe(false);
    expect(
      screen
        .getByRole("button", { name: /move forward/i })
        .hasAttribute("disabled"),
    ).toBe(false);
  });

  it("stops a pinned card moving past either end", () => {
    render(
      <GridItemToolbar pinned canMoveBack={false} canMoveForward {...handlers()} />,
    );
    expect(
      screen.getByRole("button", { name: /move back/i }).hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen
        .getByRole("button", { name: /move forward/i })
        .hasAttribute("disabled"),
    ).toBe(false);
  });

  it("hides unpublish unless the card is one that can be unpublished", () => {
    const { rerender } = render(
      <GridItemToolbar pinned={false} {...handlers()} />,
    );
    expect(screen.queryByRole("button", { name: /unpublish/i })).toBeNull();

    rerender(
      <GridItemToolbar pinned={false} onUnpublish={vi.fn()} {...handlers()} />,
    );
    expect(screen.getByRole("button", { name: /unpublish/i })).toBeTruthy();
  });

  it("calls back when a control is pressed", async () => {
    const user = userEvent.setup();
    const h = handlers();
    const onUnpublish = vi.fn();
    render(<GridItemToolbar pinned onUnpublish={onUnpublish} {...h} />);

    await user.click(screen.getByRole("button", { name: /pin/i }));
    await user.click(screen.getByRole("button", { name: /move back/i }));
    await user.click(screen.getByRole("button", { name: /move forward/i }));
    await user.click(screen.getByRole("button", { name: /unpublish/i }));

    expect(h.onTogglePin).toHaveBeenCalledOnce();
    expect(h.onMoveBack).toHaveBeenCalledOnce();
    expect(h.onMoveForward).toHaveBeenCalledOnce();
    expect(onUnpublish).toHaveBeenCalledOnce();
  });

  it("does not fire a move that is disabled", async () => {
    const user = userEvent.setup();
    const h = handlers();
    render(<GridItemToolbar pinned canMoveBack={false} {...h} />);
    await user.click(screen.getByRole("button", { name: /move back/i }));
    expect(h.onMoveBack).not.toHaveBeenCalled();
  });

  it("still offers unpublish on an unpinned component", () => {
    render(
      <GridItemToolbar pinned={false} onUnpublish={vi.fn()} {...handlers()} />,
    );
    expect(screen.getByRole("button", { name: /unpublish/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /move back/i })).toBeNull();
  });

  it("lays the rail out in its four groups", () => {
    render(<GridItemToolbar pinned onUnpublish={vi.fn()} {...handlers()} />);
    expect(rail()).toEqual([
      "Pin",
      "|",
      "Move back",
      "Move forward",
      "|",
      "Add column",
      "Remove column",
      "|",
      "Customize",
      "|",
      "Unpublish",
    ]);
  });

  it("keeps the width group together on the barest toolbar there is", () => {
    render(<GridItemToolbar pinned={false} {...handlers()} />);
    expect(rail()).toEqual([
      "Pin",
      "|",
      "Add column",
      "Remove column",
      "|",
      "Customize",
    ]);
  });

  it("reports the open panel on the customize control itself", () => {
    const { rerender } = render(
      <GridItemToolbar pinned={false} {...handlers()} />,
    );
    expect(
      screen
        .getByRole("button", { name: /customize/i })
        .getAttribute("aria-pressed"),
    ).toBe("false");

    rerender(
      <GridItemToolbar pinned={false} propertiesOpen {...handlers()} />,
    );
    expect(
      screen
        .getByRole("button", { name: /customize/i })
        .getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("asks for the panel when customize is pressed", async () => {
    const user = userEvent.setup();
    const fns = handlers();
    render(<GridItemToolbar pinned={false} {...fns} />);
    await user.click(screen.getByRole("button", { name: /customize/i }));
    expect(fns.onToggleProperties).toHaveBeenCalledOnce();
  });

  it("marks customize as the panel's own trigger", () => {
    render(<GridItemToolbar pinned={false} {...handlers()} />);
    expect(
      screen
        .getByRole("button", { name: /customize/i })
        .hasAttribute("data-properties-trigger"),
    ).toBe(true);
  });

  it("offers the width controls on an unpinned card", () => {
    render(<GridItemToolbar pinned={false} {...handlers()} />);
    expect(screen.getByRole("button", { name: /add column/i })).toBeTruthy();
    expect(screen.getByRole("button", { name: /remove column/i })).toBeTruthy();
  });

  it("widens and narrows on press", async () => {
    const user = userEvent.setup();
    const h = handlers();
    render(<GridItemToolbar pinned={false} {...h} />);

    await user.click(screen.getByRole("button", { name: /add column/i }));
    await user.click(screen.getByRole("button", { name: /remove column/i }));

    expect(h.onAddColumn).toHaveBeenCalledOnce();
    expect(h.onRemoveColumn).toHaveBeenCalledOnce();
  });

  it("stops a card widening past the grid", () => {
    render(
      <GridItemToolbar pinned={false} canAddColumn={false} {...handlers()} />,
    );
    expect(
      screen.getByRole("button", { name: /add column/i }).hasAttribute("disabled"),
    ).toBe(true);
    expect(
      screen
        .getByRole("button", { name: /remove column/i })
        .hasAttribute("disabled"),
    ).toBe(false);
  });

  it("stops a card narrowing below one column", () => {
    render(
      <GridItemToolbar pinned={false} canRemoveColumn={false} {...handlers()} />,
    );
    expect(
      screen
        .getByRole("button", { name: /remove column/i })
        .hasAttribute("disabled"),
    ).toBe(true);
  });

  it("does not fire a width change that is disabled", async () => {
    const user = userEvent.setup();
    const h = handlers();
    render(<GridItemToolbar pinned={false} canRemoveColumn={false} {...h} />);
    await user.click(screen.getByRole("button", { name: /remove column/i }));
    expect(h.onRemoveColumn).not.toHaveBeenCalled();
  });
});
