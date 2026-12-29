// @vitest-environment jsdom
import type { MouseEvent } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { leaveByLink } from "../leave-link";

const unsaved = vi.fn(() => false);
vi.mock("@/store/shader-preset-draft", () => ({
  useShaderPresetDraftStore: { getState: () => ({}) },
  hasUnsavedShaderPresetWork: () => unsaved(),
}));

const press = (held: object = {}) => {
  const load = vi.fn();
  const event = {
    button: 0,
    preventDefault: vi.fn(),
    currentTarget: { href: "http://localhost/" },
    ...held,
  };
  leaveByLink(event as unknown as MouseEvent<HTMLAnchorElement>, load);
  return { load, prevented: event.preventDefault.mock.calls.length > 0 };
};

describe("leaveByLink", () => {
  afterEach(() => unsaved.mockReturnValue(false));

  it("leaves the link to the router when nothing would be lost", () => {
    expect(press()).toEqual({ load: expect.any(Function), prevented: false });
  });

  it("loads the page whole over unsaved work, so the browser asks first", () => {
    unsaved.mockReturnValue(true);
    const { load, prevented } = press();
    expect(prevented).toBe(true);
    expect(load).toHaveBeenCalledWith("http://localhost/");
  });

  it("leaves a press for a new tab alone, as it loses nothing", () => {
    unsaved.mockReturnValue(true);
    expect(press({ metaKey: true }).prevented).toBe(false);
  });
});
