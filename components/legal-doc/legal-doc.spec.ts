import { expect, test } from "@playwright/test";
import { eachTheme, expectNoAxeViolations, visitStates } from "../../test/helpers.ts";

eachTheme((theme) => {
  test("accessibility: no axe violations", async ({ page }) => {
    await visitStates(page, "legal-doc", theme);
    await expectNoAxeViolations(page);
  });
});

test("an html section renders one rich-text block inside the body", async ({ page }) => {
  await visitStates(page, "legal-doc", "light");
  const blocks = page.locator(".cap-legal-body > .cap-rich-text");
  expect(await blocks.count()).toBeGreaterThan(0);
});
