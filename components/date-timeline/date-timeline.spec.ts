import { expect, test } from "@playwright/test";
import {
  eachTheme,
  expectContrast,
  expectNoAxeViolations,
  visitStates,
} from "../../test/helpers.ts";

eachTheme((theme) => {
  test("accessibility: no axe violations", async ({ page }) => {
    await visitStates(page, "date-timeline", theme);
    await expectNoAxeViolations(page);
  });
  test("accessibility: text reaches its contrast, flag included", async ({ page }) => {
    await visitStates(page, "date-timeline", theme);
    await expectContrast(page, [
      {
        sel: "#s-default ~ [data-mount] [data-state='next'] .cap-date-step-flag",
        what: "the flag",
      },
      {
        sel: "#s-default ~ [data-mount] [data-state='past'] .cap-date-step-date",
        what: "a past date",
      },
      {
        sel: "#s-default ~ [data-mount] [data-state='later'] .cap-date-step-time",
        what: "a later time",
      },
    ]);
  });
});

test("accessibility: the next step is marked in words, and a past one is read as passed", async ({
  page,
}) => {
  await visitStates(page, "date-timeline", "light");
  const list = page.getByRole("list", { name: "Submission dates, earliest first" }).first();
  await expect(list.locator("[aria-current='date']")).toHaveCount(1);
  await expect(list.locator("[aria-current='date']")).toContainText("Next");
  await expect(list.locator("[data-state='past']").first()).toContainText(", passed");
  await expect(list.locator("time").nth(2)).toHaveAttribute("datetime", "2026-12-18T05:59:00.000Z");
});

test("behavior: the zone, dates-only and labels props change what is written", async ({ page }) => {
  await visitStates(page, "date-timeline", "light");
  const mount = (id: string) => page.locator(`#${id} ~ [data-mount]`);
  await expect(mount("s-default").locator("li").nth(2)).toContainText("Dec 17, 2026");
  await expect(mount("s-default").locator("li").nth(2)).toContainText("11:59 PM");
  await expect(mount("s-dates").locator(".cap-date-step-time")).toHaveCount(0);
  await expect(mount("s-labels").getByText("Up Next")).toBeVisible();
  await expect(mount("s-labels").locator("li").nth(2)).toContainText("Dec 18, 2026");
});

test("behavior: a narrow block stacks the steps in one column", async ({ page }) => {
  await visitStates(page, "date-timeline", "light");
  const steps = page.locator("#s-narrow ~ .dt-block .cap-date-step");
  const a = await steps.nth(0).boundingBox();
  const b = await steps.nth(1).boundingBox();
  expect(b!.y).toBeGreaterThan(a!.y);
  expect(Math.abs(b!.x - a!.x)).toBeLessThan(2);
});
