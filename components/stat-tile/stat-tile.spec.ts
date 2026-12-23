import { expect, test, type Page } from "@playwright/test";
import {
  eachTheme,
  expectContrast,
  expectNoAxeViolations,
  visitStates,
} from "../../test/helpers.ts";
import { tileAttributes, tileColumns, tileSteps } from "./stat-tile-columns.ts";

const grid = "section[aria-labelledby='s-grid']";

// The distinct vertical positions of the tiles in a list: how many rows they sit on.
function rowTops(page: Page, sel: string): Promise<number[]> {
  return page
    .locator(sel)
    .evaluate((list) =>
      Array.from(list.querySelectorAll(".cap-tile")).map((t) =>
        Math.round(t.getBoundingClientRect().top),
      ),
    );
}

eachTheme((theme) => {
  test("accessibility: no axe violations", async ({ page }) => {
    await visitStates(page, "stat-tile", theme);
    await expectNoAxeViolations(page);
  });

  test("accessibility: no axe violations at phone width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 760 });
    await visitStates(page, "stat-tile", theme, "phone");
    await expectNoAxeViolations(page);
  });

  test("accessibility: every text tone a tile paints reaches its contrast", async ({ page }) => {
    await visitStates(page, "stat-tile", theme);
    await expectContrast(page, [
      { sel: `${grid} .cap-tile-label`, what: "a tile's label" },
      { sel: "section[aria-labelledby='s-ok'] .cap-tile-figure", what: "an ok figure" },
      { sel: "section[aria-labelledby='s-ok'] .cap-tile-word", what: "an ok word" },
      { sel: `${grid} .cap-tile-figure small`, what: "a figure's unit" },
      { sel: "section[aria-labelledby='s-warn'] .cap-tile-figure", what: "a warning figure" },
      { sel: "section[aria-labelledby='s-warn'] .cap-tile-word", what: "a warning word" },
      { sel: "section[aria-labelledby='s-crit'] .cap-tile-figure", what: "a critical figure" },
      { sel: "section[aria-labelledby='s-crit'] .cap-tile-word", what: "a critical word" },
      { sel: "section[aria-labelledby='s-nodata'] .cap-tile-figure", what: "a no-data figure" },
      { sel: "section[aria-labelledby='s-nodata'] .cap-tile-detail", what: "a detail line" },
      {
        sel: "section[aria-labelledby='s-force'] [data-force='hover'] .cap-tile-detail",
        what: "a detail line on a hovered tile",
      },
      {
        sel: "section[aria-labelledby='s-force'] [data-force='hover'] .cap-tile-label",
        what: "a label on a hovered tile",
      },
      {
        sel: "section[aria-labelledby='s-force'] [data-force='pressed'] .cap-tile-detail",
        what: "a detail line on a pressed tile",
      },
    ]);
  });

  test("accessibility: the focus ring reaches its contrast", async ({ page }) => {
    await visitStates(page, "stat-tile", theme);
    await page
      .locator(grid)
      .getByRole("link", { name: /Sites up/ })
      .focus();
    await expectContrast(page, [
      { sel: `${grid} .cap-tile:focus-visible`, what: "a focused tile's ring", part: "outline" },
    ]);
  });

  test("accessibility: the tiles' roles and names", { tag: "@markup" }, async ({ page }) => {
    await visitStates(page, "stat-tile", theme);
    await expect(page.locator(`${grid} .cap-tiles`)).toMatchAriaSnapshot(`
      - list "Overview figures":
        - listitem:
          - link /^6 of 6 Sites up All up/
        - listitem:
          - button /^2 jobs Blocked on you Waiting on you/
        - listitem:
          - link /^2,140 of 2,000 Actions minutes Over limit/
        - listitem:
          - link /^No data Primary backup The health route has not been read yet/
        - listitem:
          - button /^78% of today's limit D1 rows read Near limit/
        - listitem:
          - link /^0 Open findings None open/
    `);
    // The sparkline is an inline primitive: an image named by its numbers, read with the tile.
    await expect(
      page.locator(grid).getByRole("link", { name: /Actions minutes/ }),
    ).toHaveAccessibleName(
      /Actions minutes per day, last 7 days, rising: 260, 280, 310, 300, 330, 320, 340\.$/,
    );
  });

  test("behavior: the row wraps onto more rows at phone width, and no tile runs out of its row", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 760 });
    await visitStates(page, "stat-tile", theme, "phone");
    const rows = await rowTops(page, ".cap-tiles-list");
    expect(new Set(rows).size, "tiles on more than one row").toBeGreaterThan(1);
    const spill = await page.locator(".cap-tiles-list").evaluate((list) => {
      const edge = list.getBoundingClientRect().right + 1;
      return Array.from(list.querySelectorAll(".cap-tile")).filter(
        (t) => t.getBoundingClientRect().right > edge,
      ).length;
    });
    expect(spill).toBe(0);
  });

  test("behavior: a tile is never narrower than its text, at any width", async ({ page }) => {
    for (const width of [390, 760, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await visitStates(page, "stat-tile", theme);
      const cut = await page
        .locator(`${grid} .cap-tile`)
        .evaluateAll(
          (tiles) =>
            tiles.filter((t) =>
              Array.from(t.querySelectorAll<HTMLElement>(".cap-tile-line, .cap-tile-detail")).some(
                (el) => el.scrollWidth > el.clientWidth + 1,
              ),
            ).length,
        );
      expect(cut, `tiles with cut text at ${width} px`).toBe(0);
    }
  });

  test("behavior: a tile with its numbers has them as a hidden table under it, outside the link", async ({
    page,
  }) => {
    await visitStates(page, "stat-tile", theme);
    const frame = page.locator("#grid-sites-data");
    await expect(frame.locator("a.cap-tile")).toHaveCount(1);
    await expect(frame.locator("a.cap-tile table")).toHaveCount(0);
    // Read by screen readers and AI agents, never shown, so it never pushes the grid down.
    await expect(frame.locator(".enarratio-data.enarratio-visually-hidden table")).toHaveCount(1);
    // The sparkline is an inline primitive: an image named by its numbers, no frame of its own.
    await expect(
      frame.getByRole("img", { name: "Sites up, last 7 days: 6 of 6 every day." }),
    ).toHaveCount(1);
    await expect(frame.locator(".cap-chart")).toHaveCount(0);
    await expect(frame.getByRole("table")).toHaveCount(1);
    await expect(frame.getByRole("row", { name: /Tue, Sep 29/ })).toHaveCount(1);
  });
  test("behavior: a static tile is text: no link, no button, no tab stop, and every tone reaches its contrast", async ({
    page,
  }) => {
    await visitStates(page, "stat-tile", theme);
    const sec = "section[aria-labelledby='s-static']";
    await expect(page.locator(`${sec} .cap-tile`)).toHaveCount(6);
    await expect(page.locator(`${sec} a, ${sec} button`)).toHaveCount(0);
    // The label comes before the figure, so it reads "Open rate 41% up 8%".
    await expect(page.locator(`${sec} .cap-tile`).nth(1)).toHaveText(
      /Open rate\s*41%\s*▲\s*up 8%\s*Against/,
    );
    await expectContrast(page, [
      { sel: `${sec} .cap-tile-label`, what: "a static tile's label" },
      { sel: `${sec} .cap-tile-detail`, what: "a static tile's note" },
      { sel: `${sec} .cap-delta[data-tone='good']`, what: "a good delta" },
      { sel: `${sec} .cap-delta[data-tone='bad']`, what: "a bad delta" },
      { sel: `${sec} [data-tone='crit'] .cap-tile-figure`, what: "a critical static figure" },
      {
        sel: "section[aria-labelledby='s-static-lg'] [data-tone='accent'] .cap-tile-figure",
        what: "an accent figure",
      },
    ]);
  });
});

test("behavior: balanced tiles never leave one small tile alone on the last row", async ({
  page,
}) => {
  expect(tileColumns(1, 6)).toBe(1);
  expect(tileColumns(4, 6)).toBe(4);
  expect(tileColumns(7, 6)).toBe(4);
  expect(tileColumns(7, 2)).toBe(2);
  expect(tileSteps(7, 6)).toEqual({ narrow: 2, mid: 3, wide: 4, full: 4 });
  expect(tileSteps(5, 99).full).toBe(5);
  expect(tileAttributes(7, 6)["data-alone-narrow"]).toBe("");
  expect(tileAttributes(7, 6)["data-alone-wide"]).toBeUndefined();
  await visitStates(page, "stat-tile", "light");
  const block = (width: string) =>
    page.locator(`.balanced-block[data-width='${width}'] .cap-tiles-list`);
  const columns = (width: string) =>
    block(width).evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(await columns("narrow")).toBe(2);
  expect(await columns("mid")).toBe(3);
  expect(await columns("wide")).toBe(4);
  const last = await block("narrow").locator("li").last().boundingBox();
  const list = await block("narrow").boundingBox();
  expect(last!.width).toBeGreaterThan(list!.width - 2);
  const lastWide = await block("wide").locator("li").last().boundingBox();
  expect(lastWide!.width).toBeLessThan(list!.width);
});
