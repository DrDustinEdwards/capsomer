import { expect, test } from "@playwright/test";
import { eachTheme, expectNoAxeViolations, visitStates } from "../../test/helpers.ts";

eachTheme((theme) => {
  test("accessibility: no axe violations", async ({ page }) => {
    await visitStates(page, "filter-bar", theme);
    await expectNoAxeViolations(page);
  });
});

test("behavior: a live bar waits out an IME composition, then applies", async ({ page }) => {
  await visitStates(page, "filter-bar", "light");
  const field = page.locator("#sample-live").getByLabel("Name or email");
  await field.evaluate((el) => {
    const input = el as HTMLInputElement;
    input.dispatchEvent(new CompositionEvent("compositionstart", { bubbles: true }));
    input.value = "ni";
    input.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true }));
  });
  await page.waitForTimeout(500);
  expect(page.url()).not.toContain("q=ni");
  await field.evaluate((el) => {
    const input = el as HTMLInputElement;
    input.value = "你";
    input.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true }));
  });
  await page.waitForURL(/[?&]q=%E4%BD%A0/);
});

test("applied filters are removable links and the Apply button carries the count", async ({
  page,
}) => {
  await visitStates(page, "filter-bar", "light");
  const bar = page.locator("#sample-active form");
  await expect(bar.getByRole("link", { name: "Remove filter: Topic: Pricing" })).toBeVisible();
  await expect(bar.getByRole("link", { name: "Clear all" })).toBeVisible();
  await expect(bar.getByRole("button", { name: "Show 14 results" })).toBeVisible();
  await expect(bar.getByLabel("Security")).toBeDisabled();
});

test("phone drawer: opens over the page without moving it, closes with Escape", async ({
  page,
}) => {
  await visitStates(page, "filter-bar", "light");
  const bar = page.locator("#sample-drawer form");
  const section = page.locator("#s-empty");
  const gap = async () => (await section.boundingBox())!.y - (await bar.boundingBox())!.y;
  const before = await gap();
  await bar.getByRole("button", { name: /^Filters/ }).click();
  const drawer = bar.getByRole("dialog", { name: "Filters" });
  await expect(drawer).toBeVisible();
  expect(await gap()).toBe(before);
  await expect(drawer.getByRole("button", { name: "Show 14 results" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(bar.getByRole("button", { name: /^Filters/ })).toBeFocused();
});
