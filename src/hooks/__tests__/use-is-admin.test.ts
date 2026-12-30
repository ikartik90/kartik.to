// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.fn();
const imported = vi.fn();
let settled = true;

/** The hook afresh, its session unread. */
async function fresh() {
  vi.resetModules();
  vi.doMock("@/lib/auth/client", () => {
    imported();
    return { authClient: { getSession } };
  });
  vi.doMock("@/hooks/use-first-fold-settled", () => ({ useFirstFoldSettled: () => settled }));
  return (await import("../use-is-admin")).useIsAdmin;
}

describe("useIsAdmin", () => {
  beforeEach(() => {
    settled = true;
    imported.mockClear();
    getSession.mockReset().mockResolvedValue({ data: { user: { email: "a@b.c" } } });
  });

  it("is false with no session", async () => {
    getSession.mockResolvedValue({ data: null });
    const useIsAdmin = await fresh();
    const { result } = renderHook(() => useIsAdmin());
    await waitFor(() => expect(getSession).toHaveBeenCalled());
    await act(async () => {});
    expect(result.current).toBe(false);
  });

  it("is true once a session with a user is in hand, and false until then", async () => {
    const useIsAdmin = await fresh();
    const { result } = renderHook(() => useIsAdmin());
    expect(result.current).toBe(false);
    await waitFor(() => expect(result.current).toBe(true));
  });

  it("answers false on the render that hydrates, even with a session in hand", async () => {
    const useIsAdmin = await fresh();
    const { result } = renderHook(() => useIsAdmin());
    await waitFor(() => expect(result.current).toBe(true));
    const Answer = () => String(useIsAdmin());
    expect(renderToString(createElement(Answer))).toBe("false");
  });

  it("leaves the sign-in code alone until the first fold is settled", async () => {
    settled = false;
    const useIsAdmin = await fresh();
    const { result, rerender } = renderHook(() => useIsAdmin());
    await act(async () => {});
    expect(imported).not.toHaveBeenCalled();
    settled = true;
    rerender();
    await waitFor(() => expect(result.current).toBe(true));
  });

  it("doesn't wait where the answer is wanted now", async () => {
    settled = false;
    const useIsAdmin = await fresh();
    const { result } = renderHook(() => useIsAdmin({ now: true }));
    await waitFor(() => expect(result.current).toBe(true));
  });

  it("reads the session once however many ask, and again after a failed read", async () => {
    getSession.mockRejectedValueOnce(new Error("offline"));
    const useIsAdmin = await fresh();
    const first = renderHook(() => useIsAdmin());
    renderHook(() => useIsAdmin());
    await act(async () => {});
    await waitFor(() => expect(getSession).toHaveBeenCalledOnce());
    await act(async () => {});
    renderHook(() => useIsAdmin());
    await waitFor(() => expect(first.result.current).toBe(true));
    expect(getSession).toHaveBeenCalledTimes(2);
  });
});
