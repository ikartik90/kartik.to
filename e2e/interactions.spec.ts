import { expect, test } from "./fixtures";

// `ControlOrMeta`, not `Meta`: the palette opens on ⌘ on Apple hardware and Ctrl elsewhere.
test.describe("command palette", () => {
  test("opens on the platform's shortcut and closes on Escape", async ({
    page,
    pageFailures,
  }) => {
    await page.goto("/");

    const palette = page.getByRole("dialog", { name: "Command palette" });
    await expect(palette).toBeHidden();

    await expect(page.locator("[data-site-menu-shortcut]")).toHaveText(
      process.platform === "darwin" ? "⌘K" : "Ctrl K",
    );

    await page.keyboard.press("ControlOrMeta+k");
    await expect(palette).toBeVisible();
    await expect(page.getByPlaceholder("Search…")).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(palette).toBeHidden();

    expect(pageFailures).toEqual([]);
  });

  test("filters commands as you type", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("ControlOrMeta+k");

    const palette = page.getByRole("dialog", { name: "Command palette" });

    await page.getByPlaceholder("Search…").fill("resume");
    await expect(palette.getByText("Resume")).toBeVisible();

    await page.getByPlaceholder("Search…").fill("zzzzz");
    await expect(palette.getByText("Resume")).toBeHidden();
  });

  test("does not expose admin commands to an anonymous visitor", async ({
    page,
  }) => {
    await page.goto("/");
    await page.keyboard.press("ControlOrMeta+k");

    await expect(page.getByRole("dialog", { name: "Command palette" })).toBeVisible();
    await expect(page.getByText("New Blog Article")).toBeHidden();
    await expect(page.getByText("Publish")).toBeHidden();
  });
});

test.describe("on a device set to dark", () => {
  test.use({ colorScheme: "dark" });

  test("the site stays light, with no theme to switch", async ({
    page,
    pageFailures,
  }) => {
    await page.goto("/");

    const lightness = await page.evaluate(() => {
      const context = document.createElement("canvas").getContext("2d")!;
      context.fillStyle = getComputedStyle(document.body).backgroundColor;
      context.fillRect(0, 0, 1, 1);
      return context.getImageData(0, 0, 1, 1).data[0];
    });
    expect(lightness).toBeGreaterThan(200);
    await expect(page.getByRole("button", { name: /theme/i })).toHaveCount(0);

    expect(pageFailures).toEqual([]);
  });
});
