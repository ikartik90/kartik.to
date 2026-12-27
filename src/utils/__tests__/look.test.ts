// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { LOOK_SCRIPT } from "../look";

const root = document.documentElement;

/** A full load of `address`, as the server sends it. */
function load(address: string) {
  root.setAttribute("data-look", "newline");
  history.replaceState(null, "", address);
  new Function(LOOK_SCRIPT)();
  return root.getAttribute("data-look");
}

describe("LOOK_SCRIPT", () => {
  beforeEach(() => sessionStorage.clear());
  afterEach(() => history.replaceState(null, "", "/"));

  it.each(["/", "/about", "/?look=newline", "/?look=other"])("leaves Newline's look on at %s", (address) => {
    expect(load(address)).toBe("newline");
  });

  it("takes it off at ?look=current", () => {
    expect(load("/about?look=current")).toBeNull();
  });

  it("opens a plain link in Newline's look in a tab that had the other", () => {
    load("/?look=current");
    expect(load("/")).toBe("newline");
    // Kept by an earlier version of the site.
    sessionStorage.setItem("look", "current");
    expect(load("/")).toBe("newline");
  });
});
