import { expect, test } from "@playwright/test";
import { eachTheme, expectNoAxeViolations, visitStates } from "../../test/helpers.ts";

eachTheme((theme) => {
  test("accessibility: no axe violations", async ({ page }) => {
    await visitStates(page, "document-archive", theme);
    await expectNoAxeViolations(page);
  });

  test("accessibility: each category is a named list of links to its documents", async ({
    page,
  }) => {
    await visitStates(page, "document-archive", theme);
    const list = page.getByRole("list", { name: "Field notes", exact: true });
    await expect(list.getByRole("link")).toHaveText([
      "Field notes, spring",
      "Release notes, version 4",
    ]);
    await expect(page.getByRole("link", { name: "All 3 annual reports" })).toBeVisible();
  });

  test("keyboard: Tab goes from the download to Open, Previous, Next, then the viewer", async ({
    page,
  }) => {
    await visitStates(page, "document-archive", theme);
    const doc = page.locator("#s-page ~ *");
    await doc.getByRole("link", { name: "Download the PDF" }).focus();
    await page.keyboard.press("Tab");
    await expect(doc.getByRole("link", { name: "Open the PDF" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(doc.getByRole("link", { name: "Previous: Annual report 2026" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(doc.getByRole("link", { name: "Next: Annual report 2024" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(doc.getByRole("link", { name: "A link in the viewer" })).toBeFocused();
  });

  test("behavior: an end has only its one neighbor", async ({ page }) => {
    await visitStates(page, "document-archive", theme);
    const first = page.locator("#s-first ~ * .cap-docview-pager").getByRole("link");
    await expect(first).toHaveCount(1);
    await expect(first).toHaveAccessibleName("Next: Annual report 2025");
    const last = page.locator("#s-last ~ * .cap-docview-pager").getByRole("link");
    await expect(last).toHaveCount(1);
    await expect(last).toHaveAccessibleName("Previous: Annual report 2025");
  });
});
