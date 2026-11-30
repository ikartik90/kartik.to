// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { Prototype } from "../prototype";
import { shouldDismiss } from "../sheet-frame";

afterEach(cleanup);

describe("shouldDismiss", () => {
  it("closes a sheet dragged a third of its height", () => {
    expect(shouldDismiss({ distance: 120, height: 360, velocity: 0 })).toBe(true);
  });

  it("keeps a sheet dragged less than a third of its height", () => {
    expect(shouldDismiss({ distance: 100, height: 360, velocity: 0.1 })).toBe(false);
  });

  it("closes a sheet flicked down, however short the drag", () => {
    expect(shouldDismiss({ distance: 30, height: 360, velocity: 0.8 })).toBe(true);
  });

  it("keeps a sheet flicked back up, however far it was dragged", () => {
    expect(shouldDismiss({ distance: 200, height: 360, velocity: -0.8 })).toBe(false);
  });
});

const phone = () => within(screen.getByRole("region", { name: "gStore handheld" }));
const scanner = () => within(screen.getByRole("dialog", { name: "Handheld scanner" }));

async function moveAnItem() {
  const user = userEvent.setup();
  await user.click(phone().getByRole("button", { name: /Sort and put away shipment/ }));
  await user.click(phone().getByRole("button", { name: /Carton 3/ }));
  for (const label of [/^M-003-B/, /Phantom/]) {
    await user.click(scanner().getByRole("button", { name: label }));
    await user.click(scanner().getByRole("button", { name: "Scan" }));
  }
}

/** A downward drag as a browser delivers it, ending in the click it fires on the element pressed. */
function dragDown(element: Element, distance: number) {
  const at = (y: number) => ({ pointerId: 1, pointerType: "mouse", button: 0, clientX: 100, clientY: y });
  fireEvent.pointerDown(element, at(100));
  fireEvent.pointerMove(element, at(100 + distance / 2));
  fireEvent.pointerMove(element, at(100 + distance));
  fireEvent.pointerUp(element, at(100 + distance));
  fireEvent.click(element);
}

describe("dragging a sheet", () => {
  it("closes the sheet when dragged down", async () => {
    render(<Prototype />);
    await moveAnItem();
    await userEvent.setup().click(phone().getByRole("button", { name: "Review items" }));
    const sheet = phone().getByRole("dialog", { name: "1/12 items put away" });
    dragDown(within(sheet).getByRole("heading", { name: "1/12 items put away" }), 300);
    await waitFor(() => expect(phone().queryByRole("dialog")).toBeNull());
  });

  it("closes only the top sheet of a stack", async () => {
    render(<Prototype />);
    await moveAnItem();
    const user = userEvent.setup();
    await user.click(phone().getByRole("button", { name: "Show put-away details" }));
    await user.click(phone().getByRole("button", { name: /Undo and report/ }));
    dragDown(phone().getByRole("heading", { name: "Report item issues" }), 300);
    await waitFor(() => expect(phone().queryByRole("dialog", { name: "Report item issues" })).toBeNull());
    expect(phone().getByRole("dialog", { name: "Item added to shelf M-003-B" })).toBeTruthy();
  });

  it("doesn't press the button the drag started on", async () => {
    render(<Prototype />);
    await moveAnItem();
    await userEvent.setup().click(phone().getByRole("button", { name: "Undo and report" }));
    dragDown(phone().getByRole("button", { name: "Box damage" }), 300);
    await waitFor(() => expect(phone().queryByRole("dialog")).toBeNull());
    expect(phone().getByText("Item added to shelf M-003-B")).toBeTruthy();
  });

  it("leaves a sheet open after a tap", async () => {
    render(<Prototype />);
    await moveAnItem();
    await userEvent.setup().click(phone().getByRole("button", { name: "Review items" }));
    dragDown(phone().getByRole("heading", { name: "1/12 items put away" }), 2);
    expect(phone().getByRole("dialog", { name: "1/12 items put away" })).toBeTruthy();
  });
});
