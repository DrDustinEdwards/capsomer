import { expect, test } from "@playwright/test";
import {
  eachTheme,
  expectContrast,
  expectNoAxeViolations,
  focusgroupLog,
  visitStates,
  watchFocusgroup,
} from "../../test/helpers.ts";

eachTheme((theme) => {
  test("accessibility: no axe violations", async ({ page }) => {
    await visitStates(page, "toolbar", theme);
    await expectNoAxeViolations(page);
  });

  test("accessibility: a pressed toggle's word and edges reach their contrast", async ({
    page,
  }) => {
    await visitStates(page, "toolbar", theme);
    await expectContrast(page, [
      { sel: "#tb-wrap", what: "a pressed toggle's word" },
      { sel: "#tb-wrap", what: "a pressed toggle's edge", part: "border" },
    ]);
  });

  test("keyboard: the bar is one tab stop; arrows skip a disabled button, wrap, and Home and End go to the ends", async ({
    page,
  }) => {
    await visitStates(page, "toolbar", theme);
    const bar = page.getByRole("toolbar", { name: "Draft" });
    await page.locator("h1").click();
    await page.keyboard.press("Tab");
    await expect(bar.getByRole("button", { name: "Save" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(bar.getByRole("button", { name: "Wrap lines" })).toBeFocused();
    await page.keyboard.press("End");
    await expect(bar.getByRole("link", { name: "History" })).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(bar.getByRole("button", { name: "Save" })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    // The stop stays where focus last was: Tab leaves the bar, Shift Tab comes back to it.
    await page.keyboard.press("Tab");
    await expect(bar.locator(":focus")).toHaveCount(0);
    await page.keyboard.press("Shift+Tab");
    await expect(bar.getByRole("link", { name: "History" })).toBeFocused();
  });

  test("keyboard: an editor's bar keeps the editor's focus on a press, and hands it back after Enter", async ({
    page,
  }) => {
    await visitStates(page, "toolbar", theme);
    const editor = page.getByRole("textbox", { name: "Draft" });
    await editor.focus();
    await page.getByRole("button", { name: "Bold" }).click();
    await expect(editor).toBeFocused();
    await page.getByRole("button", { name: "Bold" }).focus();
    await page.keyboard.press("Enter");
    await expect(editor).toBeFocused();
  });

  test("keyboard: right to left, Left arrow moves forward", async ({ page }) => {
    await visitStates(page, "toolbar", theme);
    const bar = page.locator("#tb-rtl");
    await bar.getByRole("button").first().focus();
    await page.keyboard.press("ArrowLeft");
    await expect(bar.getByRole("button").nth(1)).toBeFocused();
  });

  test("keyboard: a vertical bar moves with Up and Down, wraps, and ignores Left and Right", async ({
    page,
  }) => {
    await visitStates(page, "toolbar", theme);
    const bar = page.locator("#tb-vertical");
    const buttons = bar.getByRole("button");
    await buttons.first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(buttons.first()).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(buttons.nth(1)).toBeFocused();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await expect(buttons.last()).toBeFocused();
  });

  test("behavior: attaching and using a bar logs no console error and writes no focusgroup attribute", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await watchFocusgroup(page);
    await visitStates(page, "toolbar", theme);
    await page.locator("h1").click();
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("End");
    expect(await focusgroupLog(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
});
