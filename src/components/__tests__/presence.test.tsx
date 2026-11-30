import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Presence, useClosing } from "../presence";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const overlay = (open: boolean, label = "Overlay") => <Presence>{open && <div role="dialog" aria-label={label} />}</Presence>;

/** One exit animation on the page, finished when `finish` is called. */
function mockExit() {
  let finish = () => {};
  const finished = new Promise<void>((resolve) => (finish = resolve));
  const animation = { finished, effect: { getComputedTiming: () => ({ endTime: 150 }) } };
  Object.defineProperty(HTMLElement.prototype, "getAnimations", {
    configurable: true,
    value: () => [animation],
  });
  return () => act(async () => finish());
}

describe("an overlay leaving", () => {
  it("stays, marked closing, until its exit animation has run", async () => {
    const finish = mockExit();
    const { rerender } = render(overlay(true));
    rerender(overlay(false));
    const dialog = screen.getByRole("dialog", { name: "Overlay" });
    expect(dialog.closest("[data-closing]")).not.toBeNull();
    await finish();
    expect(screen.queryByRole("dialog")).toBeNull();
    delete (HTMLElement.prototype as { getAnimations?: unknown }).getAnimations;
  });

  it("goes at once without an exit animation", () => {
    const { rerender } = render(overlay(true));
    rerender(overlay(false));
    return act(async () => {}).then(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("comes back, no longer closing, when it opens again before it's gone", () => {
    mockExit();
    const { rerender } = render(overlay(true));
    rerender(overlay(false));
    rerender(overlay(true, "Again"));
    expect(screen.getByRole("dialog", { name: "Again" }).closest("[data-closing]")).toBeNull();
    delete (HTMLElement.prototype as { getAnimations?: unknown }).getAnimations;
  });

  it("shows nothing when nothing was ever open", () => {
    const { container } = render(overlay(false));
    expect(container.innerHTML).toBe("");
  });
});

const step = (name: string) => (
  <Presence>
    <div key={name} role="status" aria-label={name} />
  </Presence>
);

describe("a child swapped for one with a new key", () => {
  it("keeps the old one, marked closing, beside the new one until its exit has run", async () => {
    const finish = mockExit();
    const { rerender } = render(step("First"));
    rerender(step("Second"));
    expect(screen.getByRole("status", { name: "First" }).closest("[data-closing]")).not.toBeNull();
    expect(screen.getByRole("status", { name: "Second" }).closest("[data-closing]")).toBeNull();
    await finish();
    expect(screen.queryByRole("status", { name: "First" })).toBeNull();
    expect(screen.getByRole("status", { name: "Second" })).toBeTruthy();
    delete (HTMLElement.prototype as { getAnimations?: unknown }).getAnimations;
  });
});

function Leaving({ label }: { label: string }) {
  return <div role="note" aria-label={label} data-leaving={useClosing() || undefined} />;
}

describe("what a Presence holds", () => {
  it("knows when it's on its way out", () => {
    mockExit();
    const held = (open: boolean) => <Presence>{open && <Leaving label="Held" />}</Presence>;
    const { rerender } = render(held(true));
    expect(screen.getByRole("note").dataset.leaving).toBeUndefined();
    rerender(held(false));
    expect(screen.getByRole("note").dataset.leaving).toBe("true");
    delete (HTMLElement.prototype as { getAnimations?: unknown }).getAnimations;
  });
});
