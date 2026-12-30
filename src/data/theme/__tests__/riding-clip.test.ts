import { describe, expect, it } from "vitest";
import { ridingClip, SQUIRCLE_CLIP_SUPPORT } from "../radius";

describe("ridingClip", () => {
  const clip = ridingClip("16px") as Record<string, unknown>;

  it("cuts round corners where a squircle can't be drawn", () => {
    expect(clip.clipPath).toBe("inset(var(--ride-y, 0px) var(--ride-x, 0px) round 16px)");
  });

  it("cuts all four as squircles where one can", () => {
    const { clipPath } = clip[SQUIRCLE_CLIP_SUPPORT] as { clipPath: string };
    expect(clipPath).toMatch(/^shape\(from .*, close\)$/);
    expect(clipPath.match(/curve to/g)).toHaveLength(8);
    expect(clipPath.match(/line to/g)).toHaveLength(4);
  });
});
