import { expect, test, type Page } from "@playwright/test";
import { eachTheme, expectNoAxeViolations, visitStates } from "../../test/helpers.ts";

const tour = (page: Page) => page.getByRole("dialog");
const press = (page: Page, name: string) => tour(page).getByRole("button", { name }).click();
const target = (page: Page) => page.locator("[data-tour-target]");

eachTheme((theme) => {
  test("accessibility: no axe violations with a step open", async ({ page }) => {
    await visitStates(page, "tour", theme);
    await page.getByRole("button", { name: "Show Me How" }).click();
    await expect(tour(page)).toBeVisible();
    await expectNoAxeViolations(page);
  });
});

test("a tour starts only when asked, and each step names its part of the page", async ({
  page,
}) => {
  await visitStates(page, "tour", "light");
  await expect(page.locator(".cap-tour:popover-open")).toHaveCount(0);
  await page.getByRole("button", { name: "Show Me How" }).click();
  await expect(tour(page)).toHaveAccessibleName("Fees");
  await expect(tour(page)).toHaveAccessibleDescription(
    "Add each registration type with its price.",
  );
  await expect(target(page)).toHaveAttribute("id", "sample-first");
  // The step whose target is not on the page is left out, so there are three, not four.
  await expect(tour(page).locator("[data-tour-count]")).toHaveText("1 of 3");
  await expect(tour(page).getByRole("button", { name: "Back" })).toBeHidden();
  await expect(tour(page).getByRole("button", { name: "Next" })).toBeFocused();
});

test("Next and Back move between steps, and the last step's button ends the tour", async ({
  page,
}) => {
  await visitStates(page, "tour", "light");
  const starter = page.getByRole("button", { name: "Show Me How" });
  await starter.click();
  await press(page, "Next");
  await expect(tour(page)).toHaveAccessibleName("Categories");
  await expect(target(page)).toHaveAttribute("id", "sample-second");
  await press(page, "Back");
  await expect(tour(page)).toHaveAccessibleName("Fees");
  await press(page, "Next");
  await press(page, "Next");
  await expect(tour(page).locator("[data-tour-count]")).toHaveText("3 of 3");
  await press(page, "Done");
  await expect(page.locator(".cap-tour:popover-open")).toHaveCount(0);
  await expect(target(page)).toHaveCount(0);
  await expect(starter).toBeFocused();
});

test("Skip and Esc end the tour and return focus; the page under it stays usable", async ({
  page,
}) => {
  await visitStates(page, "tour", "light");
  const starter = page.getByRole("button", { name: "Show Me How" });
  await starter.click();
  // No backdrop: the control the step points at takes a click while the tour is open.
  await page.getByRole("button", { name: "Add Fee" }).click();
  await expect(tour(page)).toBeVisible();
  await press(page, "Skip");
  await expect(page.locator(".cap-tour:popover-open")).toHaveCount(0);
  await expect(starter).toBeFocused();
  await starter.click();
  await expect(tour(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".cap-tour:popover-open")).toHaveCount(0);
  await expect(starter).toBeFocused();
  await expect(target(page)).toHaveCount(0);
});

test("in React the tour keeps its place through a render, reports how it ended, and says when it has nothing to show", async ({
  page,
}) => {
  await visitStates(page, "tour", "light");
  const said = page.locator("#react-said");
  await expect(said).toContainText("A tour of nothing is available: false.");
  await page.getByRole("button", { name: "Start the React Tour" }).click();
  await press(page, "Next");
  await expect(tour(page)).toHaveAccessibleName("Check-In");
  // The open step may lie over the button; the press is sent straight to it.
  await page.getByRole("button", { name: "Render Again" }).dispatchEvent("click");
  await expect(said).toContainText("Rendered 1 more times.");
  await expect(tour(page)).toHaveAccessibleName("Check-In");
  await press(page, "Done");
  await expect(page.locator(".cap-tour:popover-open")).toHaveCount(0);
  await expect(said).toContainText("Ended: done at step 2.");
  // None of its steps is on the page: nothing opens, and onEnd says so, so `open` does not stay true.
  await page.getByRole("button", { name: "Start a Tour of Nothing" }).dispatchEvent("click");
  await expect(said).toContainText("Ended: skipped at step 1.");
  await expect(page.locator(".cap-tour:popover-open")).toHaveCount(0);
});

test("a ring surrounds the step's part and follows it to the next; it is gone when the tour ends", async ({
  page,
}) => {
  await visitStates(page, "tour", "light");
  await page.getByRole("button", { name: "Show Me How" }).click();
  const ring = page.locator(".cap-tour-spot");
  const around = async (id: string) => {
    const part = (await page.locator(`#${id}`).boundingBox())!;
    await expect
      .poll(async () => {
        const box = (await ring.boundingBox())!;
        return (
          box.x < part.x &&
          box.y < part.y &&
          box.x + box.width > part.x + part.width &&
          box.y + box.height > part.y + part.height &&
          box.width < part.width + 40
        );
      })
      .toBe(true);
  };
  await around("sample-first");
  await tour(page).getByRole("button", { name: "Next" }).click();
  // The card comes back with the next step's words once the ring has arrived.
  await expect(tour(page)).toHaveAccessibleName("Categories");
  await around("sample-second");
  await page.keyboard.press("Escape");
  await expect(ring).toHaveCount(0);
});
