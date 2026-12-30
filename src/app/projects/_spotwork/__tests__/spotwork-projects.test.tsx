import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const page = vi.hoisted(() => ({ settled: false }));
const loadDemoAsset = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-first-fold-settled", () => ({ useFirstFoldSettled: () => page.settled }));
vi.mock("@/utils/demo-assets", async (original) => ({ ...(await original<object>()), loadDemoAsset }));
vi.mock("../landing/landing-cards", () => ({ LandingCards: () => null }));
vi.mock("../prototype-overlay", () => ({ PrototypeOverlay: () => null }));
vi.mock("../theme", () => ({ manrope: { variable: "" }, poppins: { variable: "" }, spotworkTheme: "" }));

import { SpotworkProjects } from "../spotwork-projects";

const codeFace = expect.objectContaining({ cssVar: "--font-jetbrains-mono" });

describe("the overlay's code face", () => {
  beforeEach(() => {
    page.settled = false;
    loadDemoAsset.mockClear();
    window.history.replaceState(null, "", "/");
  });
  afterEach(cleanup);

  it("is fetched once the first fold has settled, before a project is opened", async () => {
    const { rerender } = render(<SpotworkProjects />);
    expect(loadDemoAsset).not.toHaveBeenCalled();
    page.settled = true;
    rerender(<SpotworkProjects />);
    await waitFor(() => expect(loadDemoAsset).toHaveBeenCalledWith(codeFace));
  });

  it("is fetched at once on a project's own address", () => {
    render(<SpotworkProjects project="design-system" />);
    expect(loadDemoAsset).toHaveBeenCalledWith(codeFace);
  });
});
