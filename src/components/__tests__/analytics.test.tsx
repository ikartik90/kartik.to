// @vitest-environment jsdom
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mockUseSession = vi.fn().mockReturnValue({ data: null });
vi.mock("@/lib/auth/client", () => ({ authClient: {} }));
vi.mock("@/hooks/use-is-admin", () => ({
  useIsAdmin: () => !!mockUseSession().data?.user,
}));

type Props = { beforeSend?: (event: { url: string }) => unknown };
const received: Record<string, Props> = {};
let referrerAtInject: string | undefined;

vi.mock("@vercel/analytics/next", async () => {
  const { useEffect } = await import("react");
  return {
    Analytics: (props: Props) => {
      received.analytics = props;
      useEffect(() => {
        referrerAtInject = document.referrer;
      }, []);
      return null;
    },
  };
});

vi.mock("@vercel/speed-insights/next", () => ({
  SpeedInsights: (props: Props) => {
    received.speedInsights = props;
    return null;
  },
}));

type ScriptProps = { id?: string; strategy?: string; dangerouslySetInnerHTML?: { __html: string } };
let hotjar: ScriptProps | undefined;
vi.mock("next/script", () => ({
  default: (props: ScriptProps) => {
    hotjar = props;
    return null;
  },
}));

const recorded = vi.fn().mockReturnValue(false);
vi.mock("@/utils/analytics-event", async (original) => ({
  ...(await original<typeof import("@/utils/analytics-event")>()),
  isRecordedPage: () => recorded(),
}));

import { Analytics } from "../analytics";
import {
  ANALYTICS_OPT_OUT_KEY,
  isAnalyticsOptedOut,
} from "@/utils/analytics-opt-out";
import { UNKNOWN_REFERRER } from "@/utils/analytics-referrer";

const signedInAsAuthor = () =>
  mockUseSession.mockReturnValue({ data: { user: { email: "a@b.c" } } });

afterEach(() => {
  cleanup();
  localStorage.clear();
  mockUseSession.mockReturnValue({ data: null });
  Reflect.deleteProperty(document, "referrer");
  referrerAtInject = undefined;
  hotjar = undefined;
  recorded.mockReturnValue(false);
});

describe("Analytics", () => {
  it("mounts both of Vercel's clients", () => {
    render(<Analytics />);
    expect(received.analytics).toBeDefined();
    expect(received.speedInsights).toBeDefined();
  });

  it("filters the admin surface out of both", () => {
    render(<Analytics />);

    for (const client of [received.analytics, received.speedInsights]) {
      expect(client.beforeSend?.({ url: "https://kartik.to/edit/new" })).toBe(
        null,
      );
      const published = { url: "https://kartik.to/writing/some-post" };
      expect(client.beforeSend?.(published)).toBe(published);
    }
  });
  it("fills in a missing referrer before Vercel's client starts", () => {
    render(<Analytics />);

    expect(referrerAtInject).toBe(UNKNOWN_REFERRER);
  });

  it("marks the browser once the author is seen signed in", async () => {
    signedInAsAuthor();
    render(<Analytics />);

    await waitFor(() => expect(isAnalyticsOptedOut()).toBe(true));
  });

  it("leaves a visitor's browser unmarked", async () => {
    render(<Analytics />);

    await waitFor(() => expect(received.analytics).toBeDefined());
    expect(localStorage.getItem(ANALYTICS_OPT_OUT_KEY)).toBeNull();
  });

  it("keeps the mark after the author signs out", async () => {
    signedInAsAuthor();
    const view = render(<Analytics />);
    await waitFor(() => expect(isAnalyticsOptedOut()).toBe(true));

    mockUseSession.mockReturnValue({ data: null });
    view.rerender(<Analytics />);

    expect(isAnalyticsOptedOut()).toBe(true);
  });

  it("hands the console both directions, for a browser it never sees a login on", async () => {
    render(<Analytics />);
    await waitFor(() => expect(window.analyticsOptOut).toBeTypeOf("function"));

    window.analyticsOptOut?.();
    expect(isAnalyticsOptedOut()).toBe(true);

    window.analyticsOptIn?.();
    expect(isAnalyticsOptedOut()).toBe(false);
  });

  it("loads Hotjar on a recorded page", async () => {
    recorded.mockReturnValue(true);
    render(<Analytics />);

    await waitFor(() => expect(hotjar?.id).toBe("hotjar"));
    expect(hotjar?.dangerouslySetInnerHTML?.__html).toContain("hjid:6438248");
  });

  it("holds Hotjar back until the page has loaded and the browser is idle", async () => {
    recorded.mockReturnValue(true);
    render(<Analytics />);

    await waitFor(() => expect(hotjar?.strategy).toBe("lazyOnload"));
  });

  it("leaves Hotjar off any other page", async () => {
    render(<Analytics />);

    await waitFor(() => expect(received.analytics).toBeDefined());
    expect(hotjar).toBeUndefined();
  });

  it("takes the console handles back down with it", async () => {
    render(<Analytics />);
    await waitFor(() => expect(window.analyticsOptOut).toBeTypeOf("function"));

    cleanup();

    expect(window.analyticsOptOut).toBeUndefined();
    expect(window.analyticsOptIn).toBeUndefined();
  });
});
