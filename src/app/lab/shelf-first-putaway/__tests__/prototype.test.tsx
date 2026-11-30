// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Prototype } from "../prototype";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const phone = () => within(screen.getByRole("region", { name: "gStore handheld" }));
const scanner = () => within(screen.getByRole("dialog", { name: "Handheld scanner" }));

async function aimAndScan(label: string | RegExp) {
  const user = userEvent.setup();
  await user.click(scanner().getByRole("button", { name: label }));
  await user.click(scanner().getByRole("button", { name: "Scan" }));
}

async function openCarton3() {
  const user = userEvent.setup();
  await user.click(phone().getByRole("button", { name: /Sort and put away shipment/ }));
  await user.click(phone().getByRole("button", { name: /Carton 3/ }));
}

describe("the gStore putaway prototype", () => {
  it("opens on the task list", () => {
    render(<Prototype />);
    expect(phone().getByRole("heading", { name: "My tasks" })).toBeTruthy();
  });

  it("picks the shelf whose label the scanner reads", async () => {
    render(<Prototype />);
    await openCarton3();
    expect(phone().getByRole("heading", { name: "Pick a shelf" })).toBeTruthy();
    await aimAndScan(/^M-003-B/);
    expect(phone().getByRole("heading", { name: "M-003-B" })).toBeTruthy();
    expect(phone().getByText("FOH men’s section")).toBeTruthy();
    expect(phone().getByText("Scan item to put away")).toBeTruthy();
  });

  it("maps the carton's shelves until one is scanned", async () => {
    render(<Prototype />);
    await openCarton3();
    expect(phone().getByText("Scan a shelf to start put-away")).toBeTruthy();
    for (const shelf of ["K-012-C", "M-003-B", "X-077-C", "X-079-A", "X-123-A"]) expect(phone().getByText(shelf)).toBeTruthy();
  });

  it("shows the first item the shelf takes, with its units on this shelf", async () => {
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/^M-003-B/);
    expect(phone().getByText("198967641692 • Nike")).toBeTruthy();
    expect(phone().getAllByText("Units put away on this shelf")).toHaveLength(3);
  });

  it("puts the item on the shelf by hand when its barcode won't scan", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/^M-003-B/);
    await user.click(phone().getByRole("button", { name: "Trouble scanning?" }));
    expect(phone().getByText("Item added to shelf M-003-B")).toBeTruthy();
    expect(phone().getByText("1/12 items put away")).toBeTruthy();
  });

  it("reports an item before it goes on the shelf", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/^M-003-B/);
    await user.click(phone().getByRole("button", { name: "Report item issues" }));
    await user.click(phone().getByRole("button", { name: "Box damage" }));
    await user.click(phone().getByRole("button", { name: "Review items" }));
    expect(within(phone().getByRole("dialog")).getByText("Issues")).toBeTruthy();
  });

  it("moves a scanned item onto the shelf and counts it down in Receiving", async () => {
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/^M-003-B/);
    expect(scanner().getByRole("button", { name: /Phantom.*3 units in Receiving/ })).toBeTruthy();
    await aimAndScan(/Phantom/);
    expect(phone().getByText("Item added to shelf M-003-B")).toBeTruthy();
    expect(phone().getByText("1/12 items put away")).toBeTruthy();
    expect(scanner().getByRole("button", { name: /Phantom.*2 units in Receiving/ })).toBeTruthy();
  });

  it("flags a scan past the shelf's count as an overage", async () => {
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/^M-003-B/);
    await aimAndScan(/Phantom/);
    await aimAndScan(/Phantom/);
    await aimAndScan(/Phantom/);
    expect(phone().getByText("Item not found in Receiving")).toBeTruthy();
    expect(phone().getByRole("button", { name: "Report overage" })).toBeTruthy();
    expect(phone().getByText("2/12 items put away")).toBeTruthy();
  });

  it("offers only the labels the screen can scan, below the scenarios", async () => {
    render(<Prototype />);
    expect(scanner().queryByRole("button", { name: /^M-003-B/ })).toBeNull();
    expect(scanner().queryByRole("button", { name: /Phantom/ })).toBeNull();
    await openCarton3();
    const shelf = scanner().getByRole("button", { name: /^M-003-B/ });
    expect(scanner().getByRole("listbox", { name: "Scenarios" }).compareDocumentPosition(shelf)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(scanner().queryByRole("button", { name: /Phantom/ })).toBeNull();
    await aimAndScan(/^M-003-B/);
    expect(scanner().queryByRole("button", { name: /^M-003-B/ })).toBeNull();
    expect(scanner().getByRole("button", { name: /Phantom/ })).toBeTruthy();
    expect(scanner().getByRole("button", { name: "Scan" }).hasAttribute("disabled")).toBe(true);
  });

  it("reads nothing from a torn label", async () => {
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/Torn label/);
    expect(scanner().getByText("Label unreadable")).toBeTruthy();
    expect(phone().getByRole("heading", { name: "Pick a shelf" })).toBeTruthy();
  });

  it("asks about a shelf code the system doesn't know", async () => {
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/Unknown shelf/);
    expect(phone().getByRole("dialog", { name: "S-003-R does not match any shelf in the system" })).toBeTruthy();
  });

  it("loads a scenario with the scanner already aimed, and restarts it", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await user.click(scanner().getByRole("option", { name: "Extra unit turns up" }));
    expect(scanner().getByText(/Scan a fourth at M-003-B and report the overage/)).toBeTruthy();
    await user.click(scanner().getByRole("button", { name: "Scan" }));
    expect(phone().getByText("Item not found in Receiving")).toBeTruthy();
    await user.click(scanner().getByRole("button", { name: "Restart" }));
    expect(phone().queryByText("Item not found in Receiving")).toBeNull();
    expect(phone().getByText("Item added to shelf M-003-B")).toBeTruthy();
  });

  it("asks for the item to remove from a shelf by its barcode", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await user.click(scanner().getByRole("option", { name: "Extra unit turns up" }));
    await user.click(scanner().getByRole("button", { name: "Scan" }));
    await user.click(phone().getByRole("button", { name: "Show item details" }));
    expect(phone().getByRole("button", { name: "Shelf X-079-A: 2 units" })).toBeTruthy();
    await user.click(phone().getByRole("button", { name: "Shelf M-003-B: 1 unit" }));
    const sheet = within(phone().getByRole("dialog", { name: "Shelf M-003-B" }));
    expect(sheet.getByRole("heading", { name: "Scan item to remove" })).toBeTruthy();
    expect(sheet.getByText("Scan the barcode of the item to be removed")).toBeTruthy();
  });

  it("undoes a wrong item from the scan result", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await user.click(scanner().getByRole("option", { name: "Wrong item scanned" }));
    expect(phone().getByText("5/12 items put away")).toBeTruthy();
    await user.click(phone().getByRole("button", { name: "Undo put-away" }));
    expect(phone().getByText("4/12 items put away")).toBeTruthy();
  });

  it("picks a shelf by hand when its label won't scan, then offers to report the label", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await user.click(scanner().getByRole("option", { name: "Torn shelf label" }));
    await user.click(phone().getByRole("button", { name: "Trouble scanning?" }));
    await user.click(phone().getByRole("button", { name: "M-003-B" }));
    const dialog = phone().getByRole("dialog", { name: "Report a barcode scanning issue on shelf M-003-B?" });
    await user.click(within(dialog).getByRole("button", { name: "Report damaged barcode" }));
    expect(phone().getByRole("heading", { name: "M-003-B" })).toBeTruthy();
  });

  it("opens the task with every carton not started", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await user.click(phone().getByRole("button", { name: /Sort and put away shipment/ }));
    expect(phone().getAllByRole("button", { name: /^Carton \d.*Not started/ })).toHaveLength(6);
    expect(phone().getAllByText("12 remaining")).toHaveLength(6);
  });

  it("holds the task at Not started until a carton is picked, then times it from then", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    const user = userEvent.setup();
    render(<Prototype />);
    const task = () => phone().getByRole("button", { name: /Sort and put away shipment/ });
    expect(within(task()).getByText("Not started")).toBeTruthy();
    await user.click(task());
    expect(phone().queryByText("In progress")).toBeNull();
    expect(phone().queryByRole("button", { name: "Pause task" })).toBeNull();
    await user.click(phone().getByRole("button", { name: /Carton 3/ }));
    await user.click(phone().getByRole("button", { name: "Back" }));
    expect(phone().getByText("In progress")).toBeTruthy();
    expect(phone().getByText("0m 00s")).toBeTruthy();
    act(() => vi.advanceTimersByTime(65_000));
    expect(phone().getByText("1m 05s")).toBeTruthy();
    await user.click(phone().getByRole("button", { name: "Back" }));
    expect(within(task()).getByText("In progress • 1m 05s")).toBeTruthy();
  });

  it("shows no issues on the task's carton list, even once one is reported", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/^M-003-B/);
    await user.click(phone().getByRole("button", { name: "Report item issues" }));
    await user.click(phone().getByRole("button", { name: "Box damage" }));
    await user.click(phone().getByRole("button", { name: "Back" }));
    expect(phone().getByRole("button", { name: /Carton 3/ })).toBeTruthy();
    expect(phone().queryByText("Items")).toBeNull();
    expect(phone().queryByText("Issues")).toBeNull();
  });

  it("groups a carton's review by item, without Issues while the carton has none", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/^M-003-B/);
    await aimAndScan(/Phantom/);
    await user.click(phone().getByRole("button", { name: "Review items" }));
    const review = within(phone().getByRole("dialog"));
    expect(review.getByRole("button", { name: "Group by items" }).getAttribute("aria-pressed")).toBe("true");
    expect(review.getByRole("button", { name: "Shelf M-003-B: 1 unit" })).toBeTruthy();
    expect(review.queryByText("Issues")).toBeNull();
  });

  it("groups the review by shelf, opening the current one", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/^M-003-B/);
    await user.click(phone().getByRole("button", { name: "Review items" }));
    const review = within(phone().getByRole("dialog"));
    await user.click(review.getByRole("button", { name: "Group by shelf" }));
    expect(review.getByRole("button", { name: "Shelf M-003-B" }).getAttribute("aria-expanded")).toBe("true");
    expect(review.getByRole("button", { name: "Shelf K-012-C" }).getAttribute("aria-expanded")).toBe("false");
  });

  it("offers no way to put away onto the holding shelf", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    expect(scanner().queryByRole("button", { name: /Z-000-Z/ })).toBeNull();
    await user.click(scanner().getByRole("option", { name: "Torn shelf label" }));
    await user.click(phone().getByRole("button", { name: "Trouble scanning?" }));
    expect(phone().queryByRole("button", { name: "Z-000-Z" })).toBeNull();
    expect(phone().queryByRole("button", { name: "Holding section" })).toBeNull();
  });

  it("lists only the carton's shelves when searching manually, with all shelves a tap away", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await user.click(scanner().getByRole("option", { name: "Torn shelf label" }));
    await user.click(phone().getByRole("button", { name: "Trouble scanning?" }));
    const shelves = () => phone().getAllByRole("button", { name: /^[A-Z]-\d{3}-[A-Z]$/ }).map((b) => b.textContent);
    expect(phone().getByRole("button", { name: "Carton 3 items" }).getAttribute("aria-pressed")).toBe("true");
    expect(shelves()).toEqual(["K-012-C", "M-003-B", "X-077-C", "X-079-A", "X-123-A"]);
    await user.click(phone().getByRole("button", { name: "Carton 3 items" }));
    expect(phone().getByRole("button", { name: "All shelves" }).getAttribute("aria-pressed")).toBe("false");
    expect(shelves()).toContain("M-001-A");
  });

  it("filters the shelf list as the associate types", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await user.click(scanner().getByRole("option", { name: "Torn shelf label" }));
    await user.click(phone().getByRole("button", { name: "Trouble scanning?" }));
    await user.type(phone().getByRole("searchbox", { name: "Find shelf" }), "x123");
    expect(phone().getByRole("button", { name: "X-123-A" })).toBeTruthy();
    expect(phone().queryByRole("button", { name: "M-003-B" })).toBeNull();
  });

  it("completes the task once every carton is done", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await user.click(scanner().getByRole("option", { name: "Finish the task" }));
    await user.click(phone().getByRole("button", { name: "Mark as complete" }));
    expect(phone().getByText("6 of 6 cartons • 67 of 72 items put away")).toBeTruthy();
    expect(phone().getByText("5 issues reported")).toBeTruthy();
    phone().getByRole("slider", { name: "Slide to complete" }).focus();
    await user.keyboard("{End}");
    expect(phone().getByRole("heading", { name: "My tasks" })).toBeTruthy();
  });

  it("gives the focus to whichever sheet is on top, so Escape closes it", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await openCarton3();
    await aimAndScan(/^M-003-B/);
    await aimAndScan(/Phantom/);
    await user.click(phone().getByRole("button", { name: "Show put-away details" }));
    await user.click(within(phone().getByRole("dialog")).getByRole("button", { name: /Undo and report/ }));
    expect(document.activeElement).toBe(phone().getByRole("dialog", { name: "Report item issues" }));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(phone().queryByRole("dialog", { name: "Report item issues" })).toBeNull());
    expect(document.activeElement).toBe(phone().getByRole("dialog", { name: "Item added to shelf M-003-B" }));
  });

  it("docks the scanner away and brings it back", async () => {
    const user = userEvent.setup();
    render(<Prototype />);
    await user.click(scanner().getByRole("button", { name: "Close properties panel" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Handheld scanner" })).toBeNull());
    await user.click(screen.getByRole("button", { name: "Handheld scanner" }));
    expect(scanner().getByRole("button", { name: "Scan" })).toBeTruthy();
  });
});
