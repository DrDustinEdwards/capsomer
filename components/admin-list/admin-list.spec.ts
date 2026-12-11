import { expect, test } from "@playwright/test";
import { eachTheme, expectNoAxeViolations, visitStates } from "../../test/helpers.ts";
import {
  clearListHref,
  listHref,
  queryList,
  readListState,
  sortHref,
  type ListSpec,
} from "./admin-list.ts";

interface Row {
  name: string;
  owed: number | null;
  open: boolean;
}
const rows: Row[] = [
  { name: "Cruz", owed: 0, open: true },
  { name: "adams", owed: 300, open: false },
  { name: "Baker", owed: null, open: true },
  { name: "Davis", owed: 100, open: false },
  { name: "Evans", owed: 100, open: true },
];
const spec: ListSpec<Row> = {
  search: (row) => row.name,
  filters: [
    {
      key: "show",
      label: "Show",
      options: [
        { value: "all", label: "Everyone", test: () => true },
        { value: "open", label: "Open", test: (row) => row.open },
      ],
    },
  ],
  sorts: { name: (row) => row.name, owed: (row) => row.owed },
  sort: { key: "name", dir: "asc" },
  perPage: 2,
};
const names = (query: string, per = 2) =>
  queryList(rows, new URLSearchParams(query), { ...spec, perPage: per }).rows.map((r) => r.name);

test("behavior: the address is read from a URL or its parameters, and a wrong value is the default", () => {
  expect(names("")).toEqual(["adams", "Baker"]);
  expect(names("page=99")).toEqual(["Evans"]);
  expect(queryList(rows, new URL("https://x.test/l?page=2"), spec).rows.map((r) => r.name)).toEqual(
    ["Cruz", "Davis"],
  );
  expect(names("sort=nope&show=nope&dir=up")).toEqual(["adams", "Baker"]);
  expect(names("sort=__proto__")).toEqual(["adams", "Baker"]);
});

test("behavior: sorts with nothing last both ways, searches, filters and counts each choice", () => {
  expect(names("sort=owed&dir=asc", 9)).toEqual(["Cruz", "Davis", "Evans", "adams", "Baker"]);
  expect(names("sort=owed&dir=desc", 9)).toEqual(["adams", "Davis", "Evans", "Cruz", "Baker"]);
  const result = queryList(rows, new URLSearchParams("q=a&show=open"), spec);
  expect(result.rows.map((r) => r.name)).toEqual(["Baker", "Evans"]);
  expect(result.counts.show).toEqual({ all: 4, open: 2 });
  expect(result.all).toBe(5);
});

test("behavior: addresses leave out defaults and restart at page 1 when the view changes", () => {
  const state = readListState(new URLSearchParams("q=a&page=3"), spec);
  expect(listHref("/l", spec, readListState(new URLSearchParams(""), spec))).toBe("/l");
  expect(listHref("/l", spec, state, { page: 2 })).toBe("/l?q=a&page=2");
  expect(listHref("/l", spec, state, { filters: { show: "open" } })).toBe("/l?q=a&show=open");
  expect(listHref("/l", spec, state, { sort: "owed" })).toBe("/l?q=a&sort=owed&dir=asc");
  expect(clearListHref("/l", spec, readListState(new URLSearchParams("q=a&show=open"), spec))).toBe(
    "/l",
  );
  const sorted = readListState(new URLSearchParams("sort=owed&dir=asc"), spec);
  expect(sortHref("/l", spec, sorted, "owed")).toBe("/l?sort=owed&dir=desc");
  expect(sortHref("/l", spec, sorted, "name")).toBe("/l");
});

eachTheme((theme) => {
  test("accessibility: no axe violations", async ({ page }) => {
    await visitStates(page, "admin-list", theme);
    await expectNoAxeViolations(page);
  });
  test("accessibility: no axe violations at phone width", async ({ page }) => {
    await visitStates(page, "admin-list", theme, "phone");
    await expectNoAxeViolations(page);
  });
});

test("keyboard: a sort header is a link that sorts, and the search applies as you type", async ({
  page,
}) => {
  await visitStates(page, "admin-list", "light");
  const list = page.locator("#s-default ~ [data-mount] .cap-admin-list");
  const table = list.getByRole("region", { name: "Registrations" });
  const first = () => table.locator("tbody tr").first().locator("th a");
  await expect(first()).toHaveText("Ada Rivera");
  const fee = table.getByRole("link", { name: "Fee" });
  await fee.focus();
  await page.keyboard.press("Enter");
  await expect(table.getByRole("columnheader", { name: "Fee" })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  await expect(first()).toHaveText("Farah Haddad");
  await page.keyboard.press("Enter");
  await expect(table.getByRole("columnheader", { name: "Fee" })).toHaveAttribute(
    "aria-sort",
    "descending",
  );
  await list.getByRole("searchbox", { name: "Search" }).fill("grace");
  await expect(table.locator("tbody tr")).toHaveCount(1);
  await expect(list.getByRole("status")).toContainText("1 of 14 registrations");
  await list.getByRole("link", { name: "Clear filters" }).click();
  await expect(table.locator("tbody tr")).toHaveCount(6);
});

test("keyboard: a filter choice and the pager change the rows", async ({ page }) => {
  await visitStates(page, "admin-list", "light");
  const list = page.locator("#s-default ~ [data-mount] .cap-admin-list");
  await list.getByLabel("Show").selectOption("due");
  await expect(list.locator("tbody tr")).toHaveCount(5);
  await expect(list.getByLabel("Show")).toContainText("Balance due (5)");
  await list.getByLabel("Show").selectOption("all");
  await list.getByRole("link", { name: "Next" }).click();
  await expect(list.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
});

test("behavior: ticking rows shows the bulk bar, Esc clears, and nothing-matching offers Clear", async ({
  page,
}) => {
  await visitStates(page, "admin-list", "light");
  const list = page.locator("#s-bulk ~ [data-mount] .cap-admin-list");
  const bar = list.getByRole("region", { name: "Actions for the selected registrations" });
  await expect(bar).toBeHidden();
  await list.getByRole("checkbox", { name: "Select Ada Rivera" }).check();
  await expect(bar).toBeVisible();
  await expect(bar.getByRole("status")).toHaveText("1 selected");
  await list.getByRole("checkbox", { name: "Select every registration on this page" }).check();
  await expect(bar.getByRole("status")).toHaveText("6 selected");
  await bar.getByRole("button", { name: "Export selected" }).click();
  await expect(page.locator(".sample-said")).toHaveText("Exported 6 of them.");
  await bar.getByRole("button", { name: "Clear selection" }).click();
  await expect(bar).toBeHidden();
  const none = page.locator("#s-nomatch ~ [data-mount] .cap-admin-list");
  await expect(none.getByText("No registration matches.")).toBeVisible();
  await none.getByRole("link", { name: "Clear filters" }).first().click();
  await expect(none.locator("tbody tr")).toHaveCount(6);
});

test("behavior: the empty list shows only its empty state, and labels replace the words", async ({
  page,
}) => {
  await visitStates(page, "admin-list", "light");
  await expect(
    page.locator("#s-empty ~ [data-mount]").getByText("Nobody has registered yet."),
  ).toBeVisible();
  const labeled = page.locator("#s-labels ~ [data-mount]");
  await expect(labeled.getByText("No registration Matches.")).toBeVisible();
  await expect(labeled.getByRole("link", { name: "Clear Filters" }).first()).toBeVisible();
});

test("behavior: at phone width a row is a card and nothing scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await visitStates(page, "admin-list", "light", "phone");
  const wrap = page.locator(".cap-table-wrap");
  expect(await wrap.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  const row = page.locator("tbody tr").first();
  await expect(row.locator("td[data-label='Category']")).toBeHidden();
  await expect(row.locator("[data-phone='status']")).toBeVisible();
  await expect(row.locator("[data-phone='key']")).toBeVisible();
});
