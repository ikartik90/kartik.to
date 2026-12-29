// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ArticleIntro } from "../article-intro";

describe("ArticleIntro", () => {
  afterEach(cleanup);

  it("renders the title alone: the page's menu stands outside the article", () => {
    render(<ArticleIntro title="Hello World" />);
    expect(screen.getByRole("heading", { name: "Hello World" })).toBeDefined();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("omits the heading for an empty or null title", () => {
    const { rerender } = render(<ArticleIntro title="" />);
    expect(screen.queryByRole("heading")).toBeNull();
    rerender(<ArticleIntro title={null} />);
    expect(screen.queryByRole("heading")).toBeNull();
  });
});
